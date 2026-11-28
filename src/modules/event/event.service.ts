import { pool } from "../../config/db";
import { AppError } from "../../utils/AppError";

export const createEvent = async (input: Record<string, unknown>, organizerId: number) => {
  const result = await pool.query(
    `INSERT INTO events
      (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
     VALUES ($1,$2,$3,$4,$5,$6,$6,$7,$8)
     RETURNING *`,
    [input.title, input.description, input.category, input.date, input.location,
      input.total_seats, input.price, organizerId]
  );
  return result.rows[0];
};

export const getEvents = async (search?: string) => {
  if (search) {
    const result = await pool.query(
      `SELECT * FROM events
       WHERE title ILIKE $1 OR description ILIKE $1
       ORDER BY created_at DESC`, [`%${search}%`]
    );
    return result.rows;
  }
  const result = await pool.query("SELECT * FROM events ORDER BY created_at DESC");
  return result.rows;
};

export const getEvent = async (id: number) => {
  const result = await pool.query(
    `SELECT e.*, json_build_object('id', u.id, 'name', u.name, 'email', u.email) AS organizer
     FROM events e JOIN users u ON u.id = e.organizer_id WHERE e.id = $1`, [id]
  );
  if (!result.rowCount) throw new AppError(404, "Event not found");
  return result.rows[0];
};

export const updateEvent = async (id: number, ownerId: number, input: Record<string, unknown>) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const found = await client.query("SELECT * FROM events WHERE id = $1 FOR UPDATE", [id]);
    if (!found.rowCount) throw new AppError(404, "Event not found");
    if (Number(found.rows[0].organizer_id) !== ownerId) throw new AppError(403, "You are not the owner of this event");

    const values: unknown[] = [];
    const sets: string[] = [];
    const allowed = ["title", "description", "category", "date", "location", "total_seats", "price"];
    for (const key of allowed) {
      if (Object.prototype.hasOwnProperty.call(input, key)) {
        values.push(input[key]);
        sets.push(`${key} = $${values.length}`);
      }
    }
    if (Object.prototype.hasOwnProperty.call(input, "total_seats")) {
      const soldResult = await client.query(
        "SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold FROM bookings WHERE event_id = $1 AND status = 'confirmed'",
        [id]
      );
      const sold = Number(soldResult.rows[0].sold);
      const newTotal = Number(input.total_seats);
      if (newTotal - sold < 0) throw new AppError(400, "total_seats cannot be lower than confirmed tickets sold");
      values.push(newTotal - sold);
      sets.push(`available_seats = $${values.length}`);
    }
    sets.push("updated_at = NOW()");
    values.push(id);
    const result = await client.query(
      `UPDATE events SET ${sets.join(", ")} WHERE id = $${values.length} RETURNING *`, values
    );
    await client.query("COMMIT");
    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const deleteEvent = async (id: number, ownerId: number) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const found = await client.query("SELECT * FROM events WHERE id = $1 FOR UPDATE", [id]);
    if (!found.rowCount) throw new AppError(404, "Event not found");
    if (Number(found.rows[0].organizer_id) !== ownerId) throw new AppError(403, "You are not the owner of this event");
    const bookings = await client.query(
      "SELECT id FROM bookings WHERE event_id = $1 AND status = 'confirmed' LIMIT 1", [id]
    );
    if (bookings.rowCount) throw new AppError(400, "Cannot delete an event with confirmed bookings");
    await client.query("DELETE FROM events WHERE id = $1", [id]);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
