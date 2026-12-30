import {useEffect, useState} from 'react';
import DateField from './DateField.jsx';

function parseMinCapacity(raw) {
  const trimmed = raw.trim();
  if (trimmed === '') return {value: null, error: ''};
  const parsed = Number(trimmed);
  if (!/^\d+$/.test(trimmed) || !Number.isSafeInteger(parsed)) {
    return {value: null, error: 'Số người dự họp phải là số nguyên không âm (ví dụ: 8).'};
  }
  return {value: parsed, error: ''};
}

export default function RoomsView({onBookRoom}) {
  const [date, setDate] = useState('2027-03-15');
  const [minCapacity, setMinCapacity] = useState('');
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const {value: parsedMinCapacity, error: capacityError} = parseMinCapacity(minCapacity);
  const activeError = capacityError || error;

  useEffect(() => {
    if (capacityError) {
      setRooms([]);
      setError('');
      setLoading(false);
      return undefined;
    }

    let cancelled = false;
    setLoading(true);
    setError('');

    const params = new URLSearchParams({date});
    if (parsedMinCapacity !== null) {
      params.set('minCapacity', String(parsedMinCapacity));
    }

    fetch(`/api/rooms?${params.toString()}`)
      .then(async (response) => {
        if (!response.ok) {
          let message = 'Không tải được danh sách phòng';
          try {
            const payload = await response.json();
            if (payload?.error) message = payload.error;
          } catch {
            // Keep default Vietnamese message
          }
          throw new Error(message);
        }
        return response.json();
      })
      .then((data) => {
        if (!cancelled) setRooms(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setRooms([]);
          setError(err.message);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [date, parsedMinCapacity, capacityError]);

  return (
    <section className="page-section">
      <h1 className="page-title">Phòng họp</h1>

      <div className="filter-bar">
        <DateField
          value={date}
          onChange={setDate}
          prefix="Ngày: "
          className="date-pill"
          ariaLabel="Lọc theo ngày"
        />

        <label className={`capacity-filter ${capacityError ? 'invalid' : ''}`}>
          <span className="capacity-label">Số người:</span>
          <input
            type="text"
            inputMode="numeric"
            className="capacity-input"
            value={minCapacity}
            onChange={(event) => setMinCapacity(event.target.value)}
            placeholder="Tất cả"
            aria-label="Lọc theo số người tối thiểu"
            aria-invalid={Boolean(capacityError)}
          />
        </label>
      </div>

      {activeError && (
        <p className="feedback error" role="alert">
          {activeError}
        </p>
      )}

      {loading ? (
        <p className="muted-text">Đang tải danh sách phòng...</p>
      ) : activeError ? null : rooms.length === 0 ? (
        <p className="muted-text">
          {parsedMinCapacity !== null
            ? `Không có phòng họp nào đáp ứng sức chứa tối thiểu ${parsedMinCapacity} người.`
            : 'Không có phòng họp nào.'}
        </p>
      ) : (
        <div className="card-grid">
          {rooms.map((room) => {
            const slots = room.bookedSlots || [];
            return (
              <article key={room.id} className="card">
                <h2 className="card-title">{room.name}</h2>
                <p className="card-meta">Sức chứa: {room.capacity} người</p>
                <div className="slot-list">
                  {slots.length === 0 ? (
                    <p className="slot-empty">Còn trống cả ngày</p>
                  ) : (
                    slots.map((slot, index) => (
                      <p key={`${slot.startTime}-${slot.endTime}-${index}`} className="slot-booked">
                        {slot.startTime}–{slot.endTime} đã đặt
                      </p>
                    ))
                  )}
                </div>
                <div className="card-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => onBookRoom(String(room.id), date)}
                  >
                    Đặt phòng này
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
