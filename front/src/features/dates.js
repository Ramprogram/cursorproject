import jalaali from 'jalaali-js';

const { toGregorian } = jalaali;

const persianDateFormatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit'
});

const persianDateTimeFormatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit'
});

const normalizeDigits = (value) =>
  value
    .replace(/[۰-۹]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)));

export const formatPersianDate = (value) => {
  if (!value) {
    return '---';
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return persianDateFormatter.format(date);
};

export const formatPersianDateTime = (value) => {
  if (!value) {
    return '---';
  }

  const normalized = value.includes(' ') ? value.replace(' ', 'T') : value;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return persianDateTimeFormatter.format(date);
};

export const parseJalaliInputToGregorian = (value) => {
  const normalized = normalizeDigits(value.trim()).replaceAll('-', '/');
  const parts = normalized.split('/');

  if (parts.length !== 3) {
    throw new Error('تاریخ را با قالب ۱۴۰۴/۰۱/۲۵ وارد کن.');
  }

  const [jy, jm, jd] = parts.map(Number);
  if (!jy || !jm || !jd) {
    throw new Error('تاریخ واردشده معتبر نیست.');
  }

  const gregorian = toGregorian(jy, jm, jd);
  const month = String(gregorian.gm).padStart(2, '0');
  const day = String(gregorian.gd).padStart(2, '0');

  return `${gregorian.gy}-${month}-${day}`;
};
