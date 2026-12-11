import {useEffect, useState} from 'react';
import {formatDate} from './MyBookings.jsx';

export default function RoomSchedule() {
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [roomId, setRoomId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      try {
        const [roomResponse, bookingResponse] = await Promise.all([
          fetch('/api/rooms', {signal: controller.signal}),
          fetch('/api/bookings', {signal: controller.signal}),
        ]);
        if (!roomResponse.ok || !bookingResponse.ok) throw new Error('Không tải được lịch theo phòng. Vui lòng mở lại màn để thử lại.');
        const [roomData, bookingData] = await Promise.all([roomResponse.json(), bookingResponse.json()]);
        if (controller.signal.aborted) return;
        setRooms(roomData);
        setBookings(bookingData);
        setRoomId(roomData.length ? String(roomData[0].id) : '');
        setLoading(false);
      } catch {
        if (controller.signal.aborted) return;
        setError('Không tải được lịch theo phòng. Vui lòng mở lại màn để thử lại.');
        setLoading(false);
      }
    };
    load();
    return () => controller.abort();
  }, []);

  if (loading) return <p className="status-text" role="status">Đang tải lịch theo phòng...</p>;
  if (error) return <p className="error-text" role="alert">{error}</p>;
  if (!rooms.length) return <div className="empty-state"><p>Chưa có phòng họp nào.</p></div>;

  const selectedRoom = rooms.find((room) => String(room.id) === roomId);
  const visibleBookings = bookings
    .filter((booking) => String(booking.roomId) === roomId)
    .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime));

  return (
    <section aria-label="Lịch theo phòng">
      <p className="rooms-subtitle">Chọn phòng để xem người đặt và thời gian sử dụng.</p>
      <label htmlFor="schedule-room">Phòng họp</label>
        <select id="schedule-room" className="schedule-room" value={roomId} onChange={(event) => setRoomId(event.target.value)}>
          {rooms.map((room) => <option key={room.id} value={room.id}>{room.name}</option>)}
        </select>
      <div aria-live="polite">
        {visibleBookings.length === 0 ? (
          <div className="empty-state"><p>{selectedRoom.name} chưa có lịch đặt phòng chưa hủy.</p></div>
        ) : (
          <div className="booking-list">
            {visibleBookings.map((booking) => (
              <article key={booking.id} className="booking-card">
                <div className="booking-info">
                  <h2 className="booking-title">{booking.title}</h2>
                  <p className="booking-room">{booking.roomName} · Người đặt: {booking.owner}</p>
                  <p className="booking-time">{formatDate(booking.date)} · {booking.startTime}–{booking.endTime}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
