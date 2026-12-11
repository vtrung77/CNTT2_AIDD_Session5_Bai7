import {test, expect} from '@playwright/test';
import {DatabaseSync} from 'node:sqlite';
import {mkdirSync} from 'node:fs';

// Only fixtures in these newly created rooms are changed or removed.
let db;
let occupiedId;
let emptyId;
let formRoomId;
let cancelledOnlyId;
const prefix = `E07-${Date.now()}`;
const title = (suffix) => `${prefix} ${suffix}`;

test.beforeAll(() => {
  mkdirSync('evidence', {recursive: true});
  db = new DatabaseSync('server/data.db');
  const addRoom = db.prepare('INSERT INTO rooms (name, capacity) VALUES (?, 6)');
  occupiedId = Number(addRoom.run(title('Có lịch')).lastInsertRowid);
  emptyId = Number(addRoom.run(title('Trống')).lastInsertRowid);
  formRoomId = Number(addRoom.run(title('Thử màn cũ')).lastInsertRowid);
  cancelledOnlyId = Number(addRoom.run(title('Chỉ lịch hủy')).lastInsertRowid);
  const add = db.prepare('INSERT INTO bookings (room_id, owner, title, date, start_time, end_time, cancelled_at) VALUES (?, ?, ?, ?, ?, ?, ?)');
  // Deliberately insert dates and same-day times out of order.
  add.run(occupiedId, 'Nam', title('Muộn'), '2026-12-16', '14:00', '15:00', null);
  add.run(occupiedId, 'Hà', title('Sớm'), '2026-12-14', '09:00', '10:00', null);
  add.run(occupiedId, 'Lan', title('Giữa'), '2026-12-14', '13:00', '14:00', null);
  add.run(occupiedId, 'Hà', title('Đã hủy'), '2026-12-14', '08:00', '09:00', '2026-12-11T00:00:00Z');
  add.run(occupiedId, 'Minh', title('Quá khứ'), '2020-01-01', '08:00', '09:00', null);
  add.run(cancelledOnlyId, 'Lan', title('Đã hủy duy nhất'), '2026-12-14', '08:00', '09:00', '2026-12-11T00:00:00Z');
});

test.afterAll(() => {
  if (!db) return;
  for (const id of [occupiedId, emptyId, formRoomId, cancelledOnlyId].filter(Boolean)) {
    db.prepare('DELETE FROM bookings WHERE room_id = ?').run(id);
    db.prepare('DELETE FROM rooms WHERE id = ?').run(id);
  }
  db.close();
});

test('Room schedule: all owners, cancelled exclusion, order, empty rooms, readonly and rapid selection', async ({page}) => {
  const writes = [];
  page.on('request', (request) => {
    if (request.url().includes('/api/') && request.method() !== 'GET') writes.push(request.method());
  });
  await page.goto('/');
  await page.getByRole('button', {name: 'Lịch theo phòng', exact: true}).click();
  await expect(page.getByRole('heading', {level: 1})).toHaveText('Lịch theo phòng');
  await page.getByLabel('Phòng họp', {exact: true}).selectOption(String(occupiedId));
  const cards = page.locator('.booking-card');
  await expect(cards).toHaveCount(4);
  await expect(page.locator('.booking-title')).toHaveText(['Quá khứ', 'Sớm', 'Giữa', 'Muộn'].map(title));
  await expect(cards.nth(1)).toContainText('Người đặt: Hà');
  await expect(cards.nth(2)).toContainText('Người đặt: Lan');
  await expect(cards.nth(3)).toContainText('Người đặt: Nam');
  await expect(cards.nth(1)).toContainText('Thứ Hai, 14/12 · 09:00–10:00');
  await expect(cards.nth(1)).toContainText(title('Có lịch'));
  await expect(page.getByText(title('Đã hủy'), {exact: true})).toHaveCount(0);
  await expect(page.getByRole('region', {name: 'Lịch theo phòng'}).getByRole('button')).toHaveCount(0);
  await page.screenshot({path: 'evidence/01-room-schedule.png', fullPage: true});
  await page.locator('label[for="schedule-room"]').click();
  await expect(page.getByLabel('Phòng họp', {exact: true})).toBeFocused();
  await page.getByLabel('Phòng họp', {exact: true}).selectOption(String(emptyId));
  await expect(page.locator('.empty-state')).toHaveText(`${title('Trống')} chưa có lịch đặt phòng chưa hủy.`);
  await page.screenshot({path: 'evidence/02-empty-room.png', fullPage: true});
  await page.getByLabel('Phòng họp', {exact: true}).selectOption(String(cancelledOnlyId));
  await expect(page.locator('.empty-state')).toContainText(title('Chỉ lịch hủy'));
  await expect(cards).toHaveCount(0);
  for (const id of [occupiedId, emptyId, occupiedId, cancelledOnlyId, emptyId]) {
    await page.getByLabel('Phòng họp', {exact: true}).selectOption(String(id));
  }
  await expect(page.locator('.empty-state')).toContainText(title('Trống'));
  expect(writes).toEqual([]);
  await page.setViewportSize({width: 390, height: 844});
  await page.getByLabel('Phòng họp', {exact: true}).selectOption(String(occupiedId));
  await expect(cards).toHaveCount(4);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({path: 'evidence/03-mobile.png', fullPage: true});
});

test('Loading, HTTP failure, offline failure, no rooms and remount after slow response', async ({page}) => {
  await page.goto('/');
  let release;
  const gate = new Promise((resolve) => { release = resolve; });
  await page.route('**/api/bookings', async (route) => {
    await gate;
    // Leaving the screen intentionally aborts the pending request.
    await route.continue().catch(() => {});
  });
  await page.getByRole('button', {name: 'Lịch theo phòng', exact: true}).click();
  await expect(page.getByRole('status')).toHaveText('Đang tải lịch theo phòng...');
  await page.screenshot({path: 'evidence/04-loading.png', fullPage: true});
  await page.getByRole('button', {name: 'Phòng họp', exact: true}).click();
  release();
  await page.unrouteAll({behavior: 'wait'});
  await page.getByRole('button', {name: 'Lịch theo phòng', exact: true}).click();
  await page.getByLabel('Phòng họp', {exact: true}).selectOption(String(emptyId));
  await expect(page.locator('.empty-state')).toContainText(title('Trống'));
  await page.getByRole('button', {name: 'Phòng họp', exact: true}).click();
  await page.route('**/api/bookings', (route) => route.fulfill({status: 500, body: '{}'}));
  await page.getByRole('button', {name: 'Lịch theo phòng', exact: true}).click();
  await expect(page.getByRole('alert')).toContainText('Không tải được lịch theo phòng');
  await expect(page.locator('.empty-state')).toHaveCount(0);
  await page.screenshot({path: 'evidence/05-error.png', fullPage: true});
  await page.getByRole('button', {name: 'Phòng họp', exact: true}).click();
  await page.unroute('**/api/bookings');
  await page.route('**/api/bookings', (route) => route.abort());
  await page.getByRole('button', {name: 'Lịch theo phòng', exact: true}).click();
  await expect(page.getByRole('alert')).toBeVisible();
  await page.getByRole('button', {name: 'Phòng họp', exact: true}).click();
  await page.unroute('**/api/bookings');
  await page.route('**/api/rooms', (route) => route.fulfill({json: []}));
  await page.getByRole('button', {name: 'Lịch theo phòng', exact: true}).click();
  await expect(page.locator('.empty-state')).toHaveText('Chưa có phòng họp nào.');
});

test('Regression: rooms → book → MyBookings reschedule and cancel, then reopen schedule', async ({page}) => {
  await page.goto('/');
  await expect(page.getByRole('heading', {level: 1})).toHaveText('Phòng họp');
  const room = page.getByRole('article').filter({has: page.getByRole('heading', {name: title('Thử màn cũ'), exact: true})});
  await expect(room).toContainText('Sức chứa: 6 người');
  await page.screenshot({path: 'evidence/06-old-rooms.png', fullPage: true});
  await room.getByRole('button', {name: 'Đặt phòng này'}).click();
  await expect(page.getByRole('heading', {level: 1})).toHaveText('Đặt phòng họp');
  await expect(page.locator('form select')).toHaveValue(String(formRoomId));
  await page.getByLabel('Nội dung').fill(title('Hồi quy'));
  await page.getByLabel('Ngày', {exact: true}).fill('2026-12-20');
  await page.getByLabel('Từ', {exact: true}).fill('09:00');
  await page.getByLabel('Đến', {exact: true}).fill('10:00');
  await page.getByRole('button', {name: 'Đặt phòng', exact: true}).last().click();
  await expect(page.getByText('Đã đặt phòng', {exact: true})).toBeVisible();
  await page.screenshot({path: 'evidence/07-old-booking.png', fullPage: true});
  await page.getByRole('button', {name: 'Lịch của tôi', exact: true}).click();
  const booking = page.getByRole('article').filter({has: page.getByRole('heading', {name: title('Hồi quy'), exact: true})});
  await expect(booking).toContainText('09:00–10:00');
  await page.screenshot({path: 'evidence/08-old-my-bookings.png', fullPage: true});
  await booking.getByRole('button', {name: 'Đổi giờ'}).click();
  await booking.getByLabel('Từ', {exact: true}).fill('11:00');
  await booking.getByLabel('Đến', {exact: true}).fill('10:00');
  await booking.getByRole('button', {name: 'Lưu giờ'}).click();
  await expect(booking).toContainText('Giờ kết thúc phải sau giờ bắt đầu.');
  await booking.getByLabel('Đến', {exact: true}).fill('12:00');
  await booking.getByRole('button', {name: 'Lưu giờ'}).click();
  await expect(booking).toContainText('11:00–12:00');
  await page.screenshot({path: 'evidence/09-rescheduled.png', fullPage: true});
  await page.getByRole('button', {name: 'Lịch theo phòng', exact: true}).click();
  await page.getByLabel('Phòng họp', {exact: true}).selectOption(String(formRoomId));
  await expect(page.locator('.booking-card')).toHaveCount(1);
  await expect(page.locator('.booking-card')).toContainText('11:00–12:00');
  await page.getByRole('button', {name: 'Lịch của tôi', exact: true}).click();
  await booking.getByRole('button', {name: 'Hủy lịch', exact: true}).click();
  await booking.getByRole('button', {name: 'Giữ lại'}).click();
  await expect(booking).toBeVisible();
  await booking.getByRole('button', {name: 'Hủy lịch', exact: true}).click();
  await booking.getByRole('button', {name: 'Chắc chắn hủy'}).click();
  await expect(booking).toHaveCount(0);
  await page.getByRole('button', {name: 'Lịch theo phòng', exact: true}).click();
  await page.getByLabel('Phòng họp', {exact: true}).selectOption(String(formRoomId));
  await expect(page.locator('.empty-state')).toContainText(title('Thử màn cũ'));
  await page.screenshot({path: 'evidence/10-after-cancel.png', fullPage: true});
});
