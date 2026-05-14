import { query } from '../config/db.js';
import { ensureOrganization, ensureRole } from './sharedService.js';
import { createId } from '../utils/id.js';

const baseUserSelect = `
  SELECT
    u.id,
    u.full_name AS name,
    u.username,
    u.email,
    COALESCE(r.title, 'بدون نقش') AS role,
    u.status,
    DATE_FORMAT(u.created_at, '%Y-%m-%d') AS joinedAt,
    COALESCE(o.title, '') AS organization
  FROM users u
  LEFT JOIN roles r ON r.id = u.role_id
  LEFT JOIN organizations o ON o.id = u.organization_id
`;

export const getUsers = async () => {
  const rows = await query(
    `
      ${baseUserSelect}
      ORDER BY u.created_at DESC
    `
  );

  return rows.map((row) => ({
    ...row,
    permissions: []
  }));
};

export const createUser = async ({ name, username, email, mobile, role, status, organization }) => {
  const roleId = await ensureRole(role);
  const organizationId = organization ? await ensureOrganization({ title: organization }) : null;
  const id = createId('user');

  await query(
    `
      INSERT INTO users (
        id, role_id, organization_id, full_name, username, email, mobile, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [id, roleId, organizationId, name, username, email || null, mobile || null, status]
  );

  const rows = await query(
    `
      ${baseUserSelect}
      WHERE u.id = ?
    `,
    [id]
  );

  return {
    ...rows[0],
    permissions: []
  };
};

export const updateUser = async (id, { name, username, email, mobile, role, status, organization }) => {
  const roleId = await ensureRole(role);
  const organizationId = organization ? await ensureOrganization({ title: organization }) : null;

  await query(
    `
      UPDATE users
      SET role_id = ?, organization_id = ?, full_name = ?, username = ?, email = ?, mobile = ?, status = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `,
    [roleId, organizationId, name, username, email || null, mobile || null, status, id]
  );

  const rows = await query(
    `
      ${baseUserSelect}
      WHERE u.id = ?
    `,
    [id]
  );

  return {
    ...rows[0],
    permissions: []
  };
};

export const deleteUser = async (id) => {
  await query('DELETE FROM users WHERE id = ?', [id]);
  return { id };
};
