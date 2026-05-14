import { query } from '../config/db.js';
import { createId } from '../utils/id.js';

export const getDashboardSnapshot = async () => {
  const [organizationCount, contractCount, overdueDebtCount, eventCount] = await Promise.all([
    query(`SELECT COUNT(*) AS total FROM organizations WHERE status = 'فعال'`),
    query(`SELECT COUNT(*) AS total FROM contracts WHERE status = 'فعال'`),
    query(`SELECT COUNT(*) AS total FROM debts WHERE status IN ('فعال', 'در انتظار')`),
    query(
      `
        SELECT COUNT(*) AS total
        FROM events
        WHERE MONTH(start_at) = MONTH(CURRENT_DATE())
          AND YEAR(start_at) = YEAR(CURRENT_DATE())
      `
    )
  ]);

  const contractStatsRows = await query(
    `
      SELECT status AS label, COUNT(*) AS value
      FROM contracts
      GROUP BY status
      ORDER BY COUNT(*) DESC
    `
  );

  const paymentStatsRows = await query(
    `
      SELECT status AS label, COUNT(*) AS total
      FROM payments
      GROUP BY status
    `
  );

  const alerts = [];

  if (Number(overdueDebtCount[0].total) > 0) {
    alerts.push(`${overdueDebtCount[0].total} بدهی در وضعیت نیازمند پیگیری قرار دارد.`);
  }

  const pendingPayments = paymentStatsRows.find((item) => item.label === 'در انتظار بررسی');
  if (pendingPayments) {
    alerts.push(`${pendingPayments.total} پرداخت در انتظار بررسی مدیر است.`);
  }

  const renewableContracts = await query(
    `
      SELECT COUNT(*) AS total
      FROM contracts
      WHERE end_date BETWEEN CURRENT_DATE() AND DATE_ADD(CURRENT_DATE(), INTERVAL 7 DAY)
    `
  );

  if (Number(renewableContracts[0].total) > 0) {
    alerts.push(`${renewableContracts[0].total} قرارداد تا هفت روز آینده نیاز به بررسی دارد.`);
  }

  return {
    kpis: [
      { id: 'k1', title: 'سازمان فعال', value: String(organizationCount[0].total), trend: 'از دیتابیس' },
      { id: 'k2', title: 'قرارداد جاری', value: String(contractCount[0].total), trend: 'از دیتابیس' },
      { id: 'k3', title: 'بدهی نیازمند پیگیری', value: String(overdueDebtCount[0].total), trend: 'از دیتابیس' },
      { id: 'k4', title: 'رویداد این ماه', value: String(eventCount[0].total), trend: 'از دیتابیس' }
    ],
    contractStats: contractStatsRows.map((row) => ({
      label: row.label,
      value: String(row.value)
    })),
    financialStats: paymentStatsRows.map((row) => ({
      label: row.label,
      value: String(row.total)
    })),
    alerts: alerts.length > 0 ? alerts : ['هنوز داده کافی برای ساخت هشدار مدیریتی ثبت نشده است.'],
    moduleReadiness: [
      { title: 'کاربران و دسترسی', status: 'متصل', description: 'دریافت داده از MySQL' },
      { title: 'قراردادها و استقرار', status: 'متصل', description: 'قرارداد و بدهی از MySQL' },
      { title: 'اعلان و پرداخت', status: 'متصل', description: 'پرداخت و اعلان از MySQL' },
      { title: 'امتیازدهی و رتبه‌بندی', status: 'متصل', description: 'امتیاز و رتبه از MySQL' }
    ]
  };
};

export const getScorecards = async () =>
  query(
    `
      SELECT
        sr.id,
        o.title AS organization,
        ep.title AS period,
        FORMAT(sr.total_score, 0, 'fa_IR') AS totalScore,
        COALESCE(ri.rank_no, 0) AS rank,
        COALESCE(JSON_UNQUOTE(JSON_EXTRACT(sr.axis_scores_json, '$.finance')), '۰') AS financeScore,
        COALESCE(JSON_UNQUOTE(JSON_EXTRACT(sr.axis_scores_json, '$.innovation')), '۰') AS innovationScore,
        COALESCE(JSON_UNQUOTE(JSON_EXTRACT(sr.axis_scores_json, '$.hr')), '۰') AS hrScore
      FROM score_results sr
      INNER JOIN organizations o ON o.id = sr.organization_id
      INNER JOIN evaluation_periods ep ON ep.id = sr.evaluation_period_id
      LEFT JOIN ranking_items ri ON ri.organization_id = sr.organization_id
      ORDER BY sr.calculated_at DESC
    `
  );

export const createCriterion = async ({ title, description, axis, dataType, weight, status, requiresDocument }) => {
  const id = createId('criterion');

  await query(
    `
      INSERT INTO scoring_criteria (
        id, title, description, axis, data_type, weight, score_rule_type,
        requires_document, status, version_no
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [id, title, description || null, axis, dataType, weight, 'مستقیم', requiresDocument ? 1 : 0, status, 1]
  );

  return { id };
};

export const recalculateRankings = async () => {
  const scoreRows = await query(
    `
      SELECT id, organization_id, evaluation_period_id, total_score
      FROM score_results
      ORDER BY evaluation_period_id, total_score DESC
    `
  );

  if (scoreRows.length === 0) {
    return { created: 0 };
  }

  const grouped = new Map();
  for (const row of scoreRows) {
    const key = row.evaluation_period_id;
    if (!grouped.has(key)) {
      grouped.set(key, []);
    }
    grouped.get(key).push(row);
  }

  let created = 0;

  for (const [periodId, items] of grouped.entries()) {
    const rankingId = createId('ranking');

    await query(
      `
        INSERT INTO rankings (id, evaluation_period_id, ranking_type, status)
        VALUES (?, ?, ?, ?)
      `,
      [rankingId, periodId, 'کلی', 'موقت']
    );

    for (let index = 0; index < items.length; index += 1) {
      await query(
        `
          INSERT INTO ranking_items (id, ranking_id, organization_id, score, rank_no)
          VALUES (?, ?, ?, ?, ?)
        `,
        [createId('ranking-item'), rankingId, items[index].organization_id, items[index].total_score, index + 1]
      );
      created += 1;
    }
  }

  return { created };
};
