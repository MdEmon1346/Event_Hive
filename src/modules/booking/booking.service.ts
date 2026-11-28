import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";

export const createBooking = async (eventId: number, tickets: number, attendeeId: number) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const eventResult = await client.query("SELECT * FROM events WHERE id = $1 FOR UPDATE", [eventId]);
    if (!eventResult.rowCount) throw new AppError(404, "Event not found");
    const event = eventResult.rows[0];
    if (Number(event.organizer_id) === attendeeId) throw new AppError(403, "Organizers cannot book their own events");
    if (new Date(event.date).getTime() <= Date.now()) throw new AppError(400, "This event has already passed");
    if (Number(event.available_seats) < tickets) throw new AppError(400, "Insufficient available seats for this event");
    const totalPrice = (Number(event.price) * tickets).toFixed(2);
    await client.query(
      "UPDATE events SET available_seats = available_seats - $1, updated_at = NOW() WHERE id = $2",
      [tickets, eventId]
    );
    const booking = await client.query(
      `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
       VALUES ($1,$2,$3,$4,'confirmed') RETURNING *`,
      [eventId, attendeeId, tickets, totalPrice]
    );
    await client.query("COMMIT");
    return booking.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const getBookings = async (attendeeId: number) => {
  const result = await pool.query(
    `SELECT b.id,
      json_build_object('id', e.id, 'title', e.title, 'date', e.date, 'location', e.location) AS event,
      b.tickets_booked, b.total_price, b.status, b.created_at
     FROM bookings b JOIN events e ON e.id = b.event_id
     WHERE b.attendee_id = $1 ORDER BY b.created_at DESC`, [attendeeId]
  );
  return result.rows;
};

export const cancelBooking = async (id: number, attendeeId: number) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await client.query("SELECT * FROM bookings WHERE id = $1 FOR UPDATE", [id]);
    if (!result.rowCount) throw new AppError(404, "Booking not found");
    const booking = result.rows[0];
    if (Number(booking.attendee_id) !== attendeeId) throw new AppError(403, "This booking belongs to another user");
    if (booking.status === "cancelled") throw new AppError(409, "Booking is already cancelled");
    const eventResult = await client.query("SELECT * FROM events WHERE id = $1 FOR UPDATE", [booking.event_id]);
    if (!eventResult.rowCount) throw new AppError(404, "Event not found");
    if (new Date(eventResult.rows[0].date).getTime() <= Date.now()) {
      throw new AppError(400, "A booking cannot be cancelled after the event has started");
    }
    const updated = await client.query(
      "UPDATE bookings SET status = 'cancelled', updated_at = NOW() WHERE id = $1 RETURNING *", [id]
    );
    await client.query(
      "UPDATE events SET available_seats = available_seats + $1, updated_at = NOW() WHERE id = $2",
      [booking.tickets_booked, booking.event_id]
    );
    await client.query("COMMIT");
    return updated.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
