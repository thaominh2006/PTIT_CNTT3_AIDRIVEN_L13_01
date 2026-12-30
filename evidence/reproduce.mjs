// Tái hiện các phát hiện của reviewer trên server thật với CSDL tạm.
// Chạy từ thư mục gốc dự án: node evidence/reproduce.mjs
import {spawn} from 'node:child_process';
import {mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const PORT = 5987;
const base = `http://127.0.0.1:${PORT}`;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function withServer(run) {
  const dir = mkdtempSync(join(tmpdir(), 'repro-'));
  const child = spawn(process.execPath, ['server/index.js'], {
    env: {...process.env, PORT: String(PORT), DB_PATH: join(dir, 'test.db')},
    stdio: 'ignore',
  });
  const exited = new Promise((resolve) => child.once('exit', resolve));
  for (let i = 0; i < 100; i += 1) {
    try { await fetch(`${base}/api/health`); break; } catch { await sleep(50); }
  }
  try { await run(child); } finally {
    if (child.exitCode === null) child.kill();
    await exited;
    rmSync(dir, {recursive: true, force: true});
  }
}

async function call(method, path, body) {
  try {
    const res = await fetch(base + path, {
      method,
      headers: {'content-type': 'application/json'},
      body: body && JSON.stringify(body),
    });
    const text = await res.text();
    console.log(`  ${method} ${path} ${body ? JSON.stringify(body) : ''}\n    -> ${res.status} ${text.slice(0, 260)}`);
    return JSON.parse(text);
  } catch (error) {
    console.log(`  ${method} ${path} ${body ? JSON.stringify(body) : ''}\n    -> LỖI KẾT NỐI: ${error.cause?.code || error.message}`);
    return null;
  }
}
const booking = (extra) => ({roomId: 1, owner: 'Nam', title: 'Thu', date: '2030-01-01', startTime: '09:00', endTime: '10:00', ...extra});
const lastId = async () => Math.max(...(await (await fetch(`${base}/api/bookings`)).json()).map((b) => b.id));

console.log('== Phát hiện 1: lịch đã hủy vẫn chiếm khung giờ ==');
await withServer(async () => {
  await call('POST', '/api/bookings', booking());
  await call('PATCH', `/api/bookings/${await lastId()}/cancel`, {scope: 'single'});
  const rooms = await call('GET', '/api/rooms?date=2030-01-01');
  console.log(`  bookedSlots phòng 1: ${JSON.stringify(rooms[0].bookedSlots)} (mong đợi: [])`);
});

console.log('\n== Phát hiện 2: roomId sai kiểu làm sập server ==');
await withServer(async (child) => {
  await call('POST', '/api/bookings', booking({roomId: true}));
  await sleep(200);
  await call('GET', '/api/health');
  console.log(`  Mã thoát của server: ${child.exitCode} (mong đợi: null, tức vẫn đang chạy)`);
});

console.log('\n== Phát hiện 3 (phần API): ngày sai định dạng hoặc rỗng ==');
await withServer(async () => {
  await call('GET', '/api/rooms?date=2027-03-15');
  await call('GET', '/api/rooms?date=');
  await call('GET', '/api/rooms?date=15/03/2027');
});

console.log('\n== Phát hiện 4: đổi giờ về thời điểm đã qua ==');
await withServer(async () => {
  const today = new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
  await call('POST', '/api/bookings', booking({date: today, startTime: '23:50', endTime: '23:59'}));
  const id = await lastId();
  await call('PATCH', `/api/bookings/${id}/reschedule`, {startTime: '00:00', endTime: '00:01'});
  await call('PATCH', `/api/bookings/${id}/cancel`, {scope: 'single'});
});

console.log('\n== Phát hiện 6: đặt lịch trong quá khứ ==');
await withServer(async () => {
  await call('POST', '/api/bookings', booking({date: '2020-01-01'}));
});

console.log('\n== Phát hiện 7: lặp hằng tuần vượt năm 9999 ==');
await withServer(async () => {
  await call('POST', '/api/bookings', booking({date: '9999-12-28', repeatWeekly: true, weeks: 2}));
});
