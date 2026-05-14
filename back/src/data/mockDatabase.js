export const users = [
  {
    id: 'u-100',
    name: 'سارا زمانی',
    username: 'sara.zamani',
    email: 'sara@markaz.ir',
    role: 'سوپرادمین',
    status: 'فعال',
    joinedAt: '۱۴۰۳/۰۱/۱۵',
    permissions: ['مشاهده', 'ایجاد', 'ویرایش', 'حذف']
  },
  {
    id: 'u-101',
    name: 'محمد عسگری',
    username: 'm.asgari',
    email: 'asgari@company.ir',
    role: 'مدیر',
    status: 'فعال',
    joinedAt: '۱۴۰۳/۰۳/۰۸',
    permissions: ['مشاهده', 'ایجاد', 'ویرایش']
  },
  {
    id: 'u-102',
    name: 'هسته نوآوران داده',
    username: 'novators',
    email: 'team@novators.ir',
    role: 'کاربر',
    status: 'غیرفعال',
    joinedAt: '۱۴۰۳/۰۵/۲۲',
    permissions: ['مشاهده']
  }
];

export const contracts = [
  {
    id: 'c-201',
    organization: 'شرکت آینده‌سازان',
    contractType: 'اجاره',
    startDate: '۱۴۰۳/۰۱/۰۱',
    endDate: '۱۴۰۳/۱۲/۲۹',
    amount: '۱۲۰٬۰۰۰٬۰۰۰',
    status: 'فعال',
    paymentStatus: 'دو قسط معوق',
    allocatedSpace: 'اتاق ۳۰۲'
  },
  {
    id: 'c-202',
    organization: 'هسته راهکار هوشمند',
    contractType: 'خدمات',
    startDate: '۱۴۰۳/۰۲/۱۵',
    endDate: '۱۴۰۳/۰۸/۱۵',
    amount: '۴۵٬۰۰۰٬۰۰۰',
    status: 'در حال تمدید',
    paymentStatus: 'به‌روز',
    allocatedSpace: 'فضای اشتراکی ۵'
  },
  {
    id: 'c-203',
    organization: 'شرکت رشدآور',
    contractType: 'اجاره',
    startDate: '۱۴۰۲/۱۰/۱۰',
    endDate: '۱۴۰۳/۰۶/۱۰',
    amount: '۸۰٬۰۰۰٬۰۰۰',
    status: 'منقضی',
    paymentStatus: 'تسویه شده',
    allocatedSpace: 'آزمایشگاه ۲'
  }
];

export const debts = [
  {
    id: 'd-301',
    organization: 'شرکت آینده‌سازان',
    title: 'اجاره فروردین',
    totalAmount: '۱۰٬۰۰۰٬۰۰۰',
    issuedAt: '۱۴۰۴/۰۱/۰۱',
    status: 'فعال',
    paidAmount: '۶٬۰۰۰٬۰۰۰',
    balance: '۴٬۰۰۰٬۰۰۰',
    nextDueDate: '۱۴۰۴/۰۱/۲۵',
    lastNotification: 'امروز'
  },
  {
    id: 'd-302',
    organization: 'هسته راهکار هوشمند',
    title: 'خدمات پشتیبانی',
    totalAmount: '۸٬۵۰۰٬۰۰۰',
    issuedAt: '۱۴۰۴/۰۱/۰۵',
    status: 'پیش‌نویس',
    paidAmount: '۰',
    balance: '۸٬۵۰۰٬۰۰۰',
    nextDueDate: '۱۴۰۴/۰۱/۳۰',
    lastNotification: 'ارسال نشده'
  }
];

export const payments = [
  {
    id: 'p-401',
    organization: 'شرکت آینده‌سازان',
    debtTitle: 'اجاره فروردین',
    amount: '۶٬۰۰۰٬۰۰۰',
    paidAt: '۱۴۰۴/۰۱/۱۲',
    method: 'واریز بانکی',
    status: 'تأیید شده',
    approver: 'سارا زمانی'
  },
  {
    id: 'p-402',
    organization: 'هسته راهکار هوشمند',
    debtTitle: 'خدمات پشتیبانی',
    amount: '۲٬۰۰۰٬۰۰۰',
    paidAt: '۱۴۰۴/۰۱/۱۰',
    method: 'کارت به کارت',
    status: 'در انتظار بررسی',
    approver: '---'
  }
];

export const scorecards = [
  {
    id: 's-501',
    organization: 'شرکت آینده‌سازان',
    period: 'فصل اول ۱۴۰۴',
    totalScore: '۸۷',
    rank: '۱',
    financeScore: '۹۰',
    innovationScore: '۸۵',
    hrScore: '۸۶'
  },
  {
    id: 's-502',
    organization: 'هسته راهکار هوشمند',
    period: 'فصل اول ۱۴۰۴',
    totalScore: '۷۸',
    rank: '۲',
    financeScore: '۷۵',
    innovationScore: '۸۲',
    hrScore: '۷۷'
  }
];

export const dashboardSnapshot = {
  kpis: [
    { id: 'k1', title: 'سازمان فعال', value: '۲۴', trend: '+۳' },
    { id: 'k2', title: 'قرارداد جاری', value: '۱۸', trend: '+۲' },
    { id: 'k3', title: 'بدهی معوق', value: '۷', trend: '-۱' },
    { id: 'k4', title: 'رویداد این ماه', value: '۵', trend: '+۱' }
  ],
  contractStats: [
    { label: 'فعال', value: '۱۸' },
    { label: 'در حال تمدید', value: '۴' },
    { label: 'منقضی', value: '۳' },
    { label: 'فسخ', value: '۱' }
  ],
  financialStats: [
    { label: 'پرداخت به‌موقع', value: '۷۲٪' },
    { label: 'پرداخت معوق', value: '۱۸٪' },
    { label: 'در انتظار', value: '۱۰٪' }
  ],
  alerts: [
    'سه پرداخت در انتظار بررسی مدیر مالی است.',
    'دو قرارداد تا هفت روز آینده نیاز به تمدید دارند.',
    'یک سازمان به دلیل کاهش حضور در معرض غیرفعال شدن قرار گرفته است.'
  ],
  moduleReadiness: [
    { title: 'کاربران و دسترسی', status: 'آماده', description: 'مدیریت نقش، مجوز و پروفایل' },
    { title: 'قراردادها و استقرار', status: 'آماده', description: 'پیگیری قرارداد، اسناد و پرداخت' },
    { title: 'اعلان و پرداخت', status: 'آماده اولیه', description: 'بدهی، برنامه پرداخت و اعلان' },
    { title: 'امتیازدهی و رتبه‌بندی', status: 'آماده اولیه', description: 'مدیریت معیار و نتیجه دوره' },
    { title: 'رویدادها و ثبت‌نام', status: 'در نقشه راه', description: 'اسکلت توسعه در فرانت آماده است' }
  ]
};
