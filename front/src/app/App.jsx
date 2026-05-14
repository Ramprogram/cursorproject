import { useEffect, useMemo, useState } from 'react';
import { AppShell } from '../layouts/AppShell.jsx';
import { PopupDialog } from '../components/PopupDialog.jsx';
import { DashboardPage } from '../pages/DashboardPage.jsx';
import { UsersPage } from '../pages/UsersPage.jsx';
import { ContractsPage } from '../pages/ContractsPage.jsx';
import { PaymentsPage } from '../pages/PaymentsPage.jsx';
import { ScorePage } from '../pages/ScorePage.jsx';
import { apiDelete, apiGet, apiPatch, apiPost, apiPut } from '../features/api.js';
import { formatPersianDate } from '../features/dates.js';

const sections = [
  { id: 'dashboard', title: 'پیشخوان مدیریتی', description: 'تصویر کلی مرکز رشد و شاخص‌ها' },
  { id: 'users', title: 'کاربران و دسترسی', description: 'مدیریت نقش‌ها، کاربران و سطح دسترسی' },
  { id: 'contracts', title: 'قراردادها و استقرار', description: 'قراردادها، بدهی‌ها و وضعیت استقرار' },
  { id: 'payments', title: 'اعلان و پرداخت', description: 'پرداخت‌ها، بدهی‌ها و گردش تأیید' },
  { id: 'score', title: 'امتیازدهی و رتبه‌بندی', description: 'معیارها، نتایج و رتبه سازمان‌ها' }
];

const emptyState = {
  dashboard: null,
  users: [],
  contracts: [],
  debts: [],
  payments: [],
  scorecards: []
};

const downloadJson = (fileName, data) => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
  URL.revokeObjectURL(url);
};

export default function App() {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [data, setData] = useState(emptyState);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentUserId, setCurrentUserId] = useState('');
  const [popup, setPopup] = useState({
    open: false,
    title: '',
    message: '',
    tone: 'info'
  });

  const showPopup = ({ title, message, tone = 'info' }) => {
    setPopup({ open: true, title, message, tone });
  };

  const closePopup = () => {
    setPopup((current) => ({ ...current, open: false }));
  };

  const loadData = async () => {
    try {
      setLoading(true);
      const [dashboard, users, contracts, debts, payments, scorecards] = await Promise.all([
        apiGet('/dashboard'),
        apiGet('/users'),
        apiGet('/contracts'),
        apiGet('/contracts/debts'),
        apiGet('/contracts/payments'),
        apiGet('/dashboard/scorecards')
      ]);

      setData({ dashboard, users, contracts, debts, payments, scorecards });
      setError('');

      if (!currentUserId && users.length > 0) {
        const saved = localStorage.getItem('current_user_id');
        const preferred = users.find((user) => user.id === saved)
          || users.find((user) => user.role === 'سوپرادمین')
          || users[0];
        setCurrentUserId(preferred.id);
      }
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (!currentUserId) {
      return;
    }

    localStorage.setItem('current_user_id', currentUserId);

    const loadExpiryAlerts = async () => {
      try {
        const alerts = await apiGet(`/contracts/expiry-alerts/${currentUserId}`);
        if (!alerts.length) {
          return;
        }

        const lines = alerts.map(
          (item) =>
            `قرارداد ${item.contractType} برای ${item.organization} در تاریخ ${formatPersianDate(item.endDate)} پایان می‌یابد (باقی‌مانده: ${item.daysLeft} روز).`
        );

        showPopup({
          title: 'هشدار انقضای قرارداد',
          message: lines.join('\n'),
          tone: 'danger'
        });
      } catch {
        // Ignore alert polling error to avoid interrupting core UI.
      }
    };

    loadExpiryAlerts();
  }, [currentUserId]);

  const wrapAction = async (action, successMessage) => {
    try {
      await action();
      await loadData();
      if (successMessage) {
        showPopup({
          title: 'عملیات با موفقیت انجام شد',
          message: successMessage,
          tone: 'success'
        });
      }
    } catch (actionError) {
      showPopup({
        title: 'خطا در انجام عملیات',
        message: actionError.message,
        tone: 'danger'
      });
    }
  };

  const currentSection = sections.find((section) => section.id === activeSection);
  const safeUsers = useMemo(() => data.users ?? [], [data.users]);

  return (
    <>
      <AppShell
        sections={sections}
        activeSection={activeSection}
        onChangeSection={setActiveSection}
        title={currentSection?.title || ''}
        description={currentSection?.description || ''}
        loading={loading}
        error={error}
        users={safeUsers}
        currentUserId={currentUserId}
        onChangeCurrentUser={setCurrentUserId}
      >
        {activeSection === 'dashboard' && <DashboardPage dashboard={data.dashboard} />}
        {activeSection === 'users' && (
          <UsersPage
            users={data.users}
            onCreateUser={(payload) => wrapAction(() => apiPost('/users', payload), 'کاربر با موفقیت ایجاد شد.')}
            onUpdateUser={(id, payload) => wrapAction(() => apiPut(`/users/${id}`, payload), 'اطلاعات کاربر ذخیره شد.')}
            onDeleteUser={(id) => wrapAction(() => apiDelete(`/users/${id}`), 'کاربر حذف شد.')}
            onExportUsers={() => downloadJson('users.json', data.users)}
            onShowPopup={showPopup}
          />
        )}
        {activeSection === 'contracts' && (
          <ContractsPage
            contracts={data.contracts}
            debts={data.debts}
            onCreateContract={(payload) => wrapAction(() => apiPost('/contracts', payload), 'قرارداد جدید ثبت شد.')}
            onCreateDebt={(payload) => wrapAction(() => apiPost('/contracts/debts', payload), 'بدهی جدید ثبت شد.')}
            onExportContracts={() => downloadJson('contracts.json', data.contracts)}
            onUploadFiles={(files) =>
              showPopup({
                title: 'فایل‌ها انتخاب شدند',
                message: `${files.length} فایل برای بایگانی انتخاب شد. در گام بعدی می‌توانیم آپلود سرور را هم وصل کنیم.`,
                tone: 'info'
              })
            }
          />
        )}
        {activeSection === 'payments' && (
          <PaymentsPage
            payments={data.payments}
            debts={data.debts}
            onCreateDebt={(payload) => wrapAction(() => apiPost('/contracts/debts', payload), 'بدهی جدید ثبت شد.')}
            onSendNotification={(payload) => wrapAction(() => apiPost('/contracts/notifications', payload), 'اعلان دستی ثبت و ارسال شد.')}
            onApprovePayment={(id) => wrapAction(() => apiPatch(`/contracts/payments/${id}/review`, { status: 'تأیید شده' }), 'پرداخت تأیید شد.')}
            onRejectPayment={(id, rejectReason) => wrapAction(() => apiPatch(`/contracts/payments/${id}/review`, { status: 'رد شده', rejectReason }), 'پرداخت رد شد.')}
            onExportPayments={() => downloadJson('payments.json', data.payments)}
            onShowPopup={showPopup}
          />
        )}
        {activeSection === 'score' && (
          <ScorePage
            scorecards={data.scorecards}
            onCreateCriterion={(payload) => wrapAction(() => apiPost('/dashboard/criteria', payload), 'معیار جدید ایجاد شد.')}
            onRecalculateRankings={() => wrapAction(() => apiPost('/dashboard/rankings/recalculate', {}), 'رتبه‌بندی دوباره محاسبه شد.')}
            onExportScores={() => downloadJson('scorecards.json', data.scorecards)}
            onShowPopup={showPopup}
          />
        )}
      </AppShell>

      <PopupDialog
        open={popup.open}
        title={popup.title}
        message={popup.message}
        tone={popup.tone}
        onPrimaryClick={closePopup}
        onClose={closePopup}
      />
    </>
  );
}
