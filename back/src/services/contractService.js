import { query } from '../config/db.js';
import { ensureOrganization } from './sharedService.js';
import { createId } from '../utils/id.js';

export const getContracts = async () =>
  query(
    `
      SELECT
        c.id,
        o.title AS organization,
        c.contract_type AS contractType,
        DATE_FORMAT(c.start_date, '%Y-%m-%d') AS startDate,
        DATE_FORMAT(c.end_date, '%Y-%m-%d') AS endDate,
        FORMAT(c.amount, 0, 'fa_IR') AS amount,
        c.status,
        COALESCE(c.payment_status, 'نامشخص') AS paymentStatus,
        COALESCE(c.allocated_space, '---') AS allocatedSpace
      FROM contracts c
      INNER JOIN organizations o ON o.id = c.organization_id
      ORDER BY c.created_at DESC
    `
  );

export const getContractExpiryAlerts = async (userId) => {
  const userRows = await query(
    `
      SELECT
        u.id,
        u.organization_id,
        COALESCE(r.title, '') AS roleTitle
      FROM users u
      LEFT JOIN roles r ON r.id = u.role_id
      WHERE u.id = ?
      LIMIT 1
    `,
    [userId]
  );

  if (userRows.length === 0) {
    return [];
  }

  const user = userRows[0];
  const isSuperAdmin = user.roleTitle === 'سوپرادمین';

  if (!isSuperAdmin && !user.organization_id) {
    return [];
  }

  const params = [];
  let organizationFilter = '';

  if (!isSuperAdmin) {
    organizationFilter = 'AND c.organization_id = ?';
    params.push(user.organization_id);
  }

  const rows = await query(
    `
      SELECT
        c.id,
        o.title AS organization,
        c.contract_type AS contractType,
        DATE_FORMAT(c.end_date, '%Y-%m-%d') AS endDate,
        DATEDIFF(c.end_date, CURRENT_DATE()) AS daysLeft
      FROM contracts c
      INNER JOIN organizations o ON o.id = c.organization_id
      WHERE c.status IN ('فعال', 'در حال تمدید')
        AND c.end_date BETWEEN CURRENT_DATE() AND DATE_ADD(CURRENT_DATE(), INTERVAL 7 DAY)
        ${organizationFilter}
      ORDER BY c.end_date ASC
    `,
    params
  );

  return rows;
};

export const createContract = async ({
  organization,
  organizationType,
  contractType,
  startDate,
  endDate,
  amount,
  status,
  allocatedSpace,
  paymentStatus,
  specialTerms
}) => {
  const organizationId = await ensureOrganization({
    title: organization,
    organizationType
  });
  const id = createId('contract');

  await query(
    `
      INSERT INTO contracts (
        id, organization_id, contract_type, start_date, end_date, amount, status,
        payment_status, allocated_space, special_terms
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      id,
      organizationId,
      contractType,
      startDate,
      endDate,
      amount,
      status,
      paymentStatus || null,
      allocatedSpace || null,
      specialTerms || null
    ]
  );

  const rows = await query(
    `
      SELECT
        c.id,
        o.title AS organization,
        c.contract_type AS contractType,
        DATE_FORMAT(c.start_date, '%Y-%m-%d') AS startDate,
        DATE_FORMAT(c.end_date, '%Y-%m-%d') AS endDate,
        FORMAT(c.amount, 0, 'fa_IR') AS amount,
        c.status,
        COALESCE(c.payment_status, 'نامشخص') AS paymentStatus,
        COALESCE(c.allocated_space, '---') AS allocatedSpace
      FROM contracts c
      INNER JOIN organizations o ON o.id = c.organization_id
      WHERE c.id = ?
    `,
    [id]
  );

  return rows[0];
};

export const getDebts = async () =>
  query(
    `
      SELECT
        d.id,
        o.title AS organization,
        d.title,
        FORMAT(d.total_amount, 0, 'fa_IR') AS totalAmount,
        DATE_FORMAT(d.issued_at, '%Y-%m-%d') AS issuedAt,
        d.status,
        FORMAT(
          COALESCE((
            SELECT SUM(p.amount)
            FROM payments p
            WHERE p.debt_id = d.id AND p.status = 'تأیید شده'
          ), 0),
          0,
          'fa_IR'
        ) AS paidAmount,
        FORMAT(
          d.total_amount - COALESCE((
            SELECT SUM(p.amount)
            FROM payments p
            WHERE p.debt_id = d.id AND p.status = 'تأیید شده'
          ), 0),
          0,
          'fa_IR'
        ) AS balance,
        COALESCE(
          DATE_FORMAT((
            SELECT MIN(i.due_date)
            FROM payment_plans pp
            INNER JOIN installments i ON i.payment_plan_id = pp.id
            WHERE pp.debt_id = d.id AND i.status <> 'تسویه شده'
          ), '%Y-%m-%d'),
          NULL
        ) AS nextDueDate,
        (
          SELECT MAX(
            CASE
              WHEN n.sent_at IS NOT NULL THEN DATE_FORMAT(n.sent_at, '%Y-%m-%d %H:%i:%s')
              WHEN n.scheduled_at IS NOT NULL THEN DATE_FORMAT(n.scheduled_at, '%Y-%m-%d %H:%i:%s')
              ELSE NULL
            END
          )
          FROM notifications n
          WHERE n.related_entity_type = 'debt' AND n.related_entity_id = d.id
        ) AS lastNotification
      FROM debts d
      INNER JOIN organizations o ON o.id = d.organization_id
      ORDER BY d.created_at DESC
    `
  );

export const createDebt = async ({
  organization,
  organizationType,
  contractId,
  title,
  description,
  totalAmount,
  issuedAt,
  status,
  creationMethod,
  installmentAllowed,
  paymentPlanType,
  dueDate
}) => {
  const organizationId = await ensureOrganization({
    title: organization,
    organizationType
  });
  const debtId = createId('debt');

  await query(
    `
      INSERT INTO debts (
        id, organization_id, contract_id, title, description, total_amount,
        issued_at, status, creation_method, installment_allowed
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      debtId,
      organizationId,
      contractId || null,
      title,
      description || null,
      totalAmount,
      issuedAt,
      status,
      creationMethod,
      installmentAllowed ? 1 : 0
    ]
  );

  if (dueDate) {
    const paymentPlanId = createId('plan');
    const installmentId = createId('installment');

    await query(
      `
        INSERT INTO payment_plans (
          id, debt_id, payment_method, reminder_before_days, reminder_after_days,
          reminder_repeat_limit, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `,
      [paymentPlanId, debtId, paymentPlanType || 'یک‌جا', 7, 3, 3, 'فعال']
    );

    await query(
      `
        INSERT INTO installments (
          id, payment_plan_id, amount, due_date, status
        ) VALUES (?, ?, ?, ?, ?)
      `,
      [installmentId, paymentPlanId, totalAmount, dueDate, 'پرداخت نشده']
    );
  }

  const [row] = await getDebtsById(debtId);
  return row;
};

const getDebtsById = async (id) =>
  query(
    `
      SELECT
        d.id,
        o.title AS organization,
        d.title,
        FORMAT(d.total_amount, 0, 'fa_IR') AS totalAmount,
        DATE_FORMAT(d.issued_at, '%Y-%m-%d') AS issuedAt,
        d.status,
        FORMAT(0, 0, 'fa_IR') AS paidAmount,
        FORMAT(d.total_amount, 0, 'fa_IR') AS balance,
        COALESCE(
          DATE_FORMAT((
            SELECT MIN(i.due_date)
            FROM payment_plans pp
            INNER JOIN installments i ON i.payment_plan_id = pp.id
            WHERE pp.debt_id = d.id
          ), '%Y-%m-%d'),
          NULL
        ) AS nextDueDate,
        NULL AS lastNotification
      FROM debts d
      INNER JOIN organizations o ON o.id = d.organization_id
      WHERE d.id = ?
    `,
    [id]
  );

export const getPayments = async () =>
  query(
    `
      SELECT
        p.id,
        o.title AS organization,
        d.title AS debtTitle,
        FORMAT(p.amount, 0, 'fa_IR') AS amount,
        DATE_FORMAT(p.paid_at, '%Y-%m-%d') AS paidAt,
        p.payment_method AS method,
        p.status,
        COALESCE(u.full_name, '---') AS approver
      FROM payments p
      INNER JOIN organizations o ON o.id = p.organization_id
      INNER JOIN debts d ON d.id = p.debt_id
      LEFT JOIN users u ON u.id = p.approved_by
      ORDER BY p.created_at DESC
    `
  );

export const reviewPayment = async (id, { status, rejectReason, approverId = null }) => {
  await query(
    `
      UPDATE payments
      SET status = ?, reject_reason = ?, approved_by = ?, approved_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `,
    [status, rejectReason || null, approverId, id]
  );

  const rows = await query(
    `
      SELECT
        p.id,
        o.title AS organization,
        d.title AS debtTitle,
        FORMAT(p.amount, 0, 'fa_IR') AS amount,
        DATE_FORMAT(p.paid_at, '%Y-%m-%d') AS paidAt,
        p.payment_method AS method,
        p.status,
        COALESCE(u.full_name, '---') AS approver
      FROM payments p
      INNER JOIN organizations o ON o.id = p.organization_id
      INNER JOIN debts d ON d.id = p.debt_id
      LEFT JOIN users u ON u.id = p.approved_by
      WHERE p.id = ?
    `,
    [id]
  );

  return rows[0];
};

export const createNotification = async ({ organization, organizationType, subject, body, channel, relatedEntityType, relatedEntityId }) => {
  const organizationId = await ensureOrganization({
    title: organization,
    organizationType
  });
  const id = createId('notification');

  await query(
    `
      INSERT INTO notifications (
        id, recipient_organization_id, subject, body, channel, delivery_status,
        scheduled_at, sent_at, related_entity_type, related_entity_id
      ) VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, ?, ?)
    `,
    [id, organizationId, subject, body, channel, 'ارسال شد', relatedEntityType || null, relatedEntityId || null]
  );

  return { id };
};
