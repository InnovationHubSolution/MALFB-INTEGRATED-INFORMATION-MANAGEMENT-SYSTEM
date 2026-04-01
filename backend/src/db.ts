import dotenv from 'dotenv';
import { Pool } from 'pg';

dotenv.config();

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export async function query<T = unknown>(
  text: string,
  params?: unknown[],
): Promise<T[]> {
  const result = await pool.query<T>(text, params);
  return result.rows;
}

export async function withTransaction<T>(
  fn: (client: import('pg').PoolClient) => Promise<T>,
): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function insertAuditLog(options: {
  userId: number | null;
  action: string;
  tableName?: string;
  recordId?: number | null;
  oldValues?: unknown | null;
  newValues?: unknown | null;
  ipAddress?: string | null;
}): Promise<void> {
  const {
    userId,
    action,
    tableName,
    recordId,
    oldValues,
    newValues,
    ipAddress,
  } = options;

  try {
    await pool.query(
      `INSERT INTO audit_logs
        (user_id, action, table_name, record_id, old_values, new_values, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        userId,
        action,
        tableName ?? null,
        recordId ?? null,
        oldValues ? JSON.stringify(oldValues) : null,
        newValues ? JSON.stringify(newValues) : null,
        ipAddress ?? null,
      ],
    );
  } catch (err) {
    // In development, just log; in production, route to central logging
    // eslint-disable-next-line no-console
    console.error('Failed to write audit log', err);
  }
}


