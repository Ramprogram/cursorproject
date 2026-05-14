import { query } from '../config/db.js';
import { createId } from '../utils/id.js';

export const ensureRole = async (title) => {
  if (!title) {
    return null;
  }

  const existing = await query('SELECT id FROM roles WHERE title = ? LIMIT 1', [title]);

  if (existing.length > 0) {
    return existing[0].id;
  }

  const id = createId('role');
  await query('INSERT INTO roles (id, title) VALUES (?, ?)', [id, title]);
  return id;
};

export const ensureOrganization = async ({ title, organizationType = 'شرکت', email = null, phone = null, status = 'فعال' }) => {
  if (!title) {
    return null;
  }

  const existing = await query('SELECT id FROM organizations WHERE title = ? LIMIT 1', [title]);

  if (existing.length > 0) {
    return existing[0].id;
  }

  const id = createId('org');
  await query(
    `
      INSERT INTO organizations (
        id, organization_type, title, email, phone, status
      ) VALUES (?, ?, ?, ?, ?, ?)
    `,
    [id, organizationType, title, email, phone, status]
  );

  return id;
};
