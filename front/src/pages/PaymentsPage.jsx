import { useState } from 'react';
import { ActionRow } from '../components/ActionRow.jsx';
import { DataTable } from '../components/DataTable.jsx';
import { FormModal } from '../components/FormModal.jsx';
import { PopupDialog } from '../components/PopupDialog.jsx';
import { formatPersianDate, formatPersianDateTime, parseJalaliInputToGregorian } from '../features/dates.js';

const debtDefaults = {
  organization: '',
  organizationType: 'شرکت',
  title: '',
  description: '',
  totalAmount: '',
  issuedAt: '',
  dueDate: '',
  status: 'فعال',
  creationMethod: 'دستی',
  paymentPlanType: 'یک‌جا'
};

const notificationDefaults = {
  organization: '',
  organizationType: 'شرکت',
  subject: '',
  body: '',
  channel: 'درون سامانه',
  relatedEntityType: 'debt',
  relatedEntityId: ''
};

export function PaymentsPage({
  payments,
  debts,
  onCreateDebt,
  onSendNotification,
  onApprovePayment,
  onRejectPayment,
  onExportPayments,
  onShowPopup
}) {
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [selectedDebt, setSelectedDebt] = useState(null);
  const [debtOpen, setDebtOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [debtForm, setDebtForm] = useState(debtDefaults);
  const [notificationForm, setNotificationForm] = useState(notificationDefaults);
  const [rejectReason, setRejectReason] = useState('');

  const paymentColumns = [
    { key: 'organization', label: 'سازمان' },
    { key: 'debtTitle', label: 'بدهی' },
    { key: 'amount', label: 'مبلغ' },
    { key: 'paidAt', label: 'تاریخ' },
    { key: 'method', label: 'روش پرداخت' },
    { key: 'status', label: 'وضعیت' }
  ];

  const debtColumns = [
    { key: 'organization', label: 'سازمان' },
    { key: 'title', label: 'عنوان' },
    { key: 'paidAmount', label: 'پرداخت‌شده' },
    { key: 'balance', label: 'مانده' },
    { key: 'lastNotification', label: 'آخرین اعلان' },
    { key: 'status', label: 'وضعیت' }
  ];

  const paymentRows = payments.map((payment) => ({
    ...payment,
    paidAt: formatPersianDate(payment.paidAt)
  }));

  const debtRows = debts.map((debt) => ({
    ...debt,
    lastNotification: formatPersianDateTime(debt.lastNotification)
  }));

  const openNotification = () => {
    setNotificationForm({
      ...notificationDefaults,
      organization: selectedDebt?.organization || selectedPayment?.organization || '',
      subject: selectedDebt ? `یادآوری بدهی ${selectedDebt.title}` : '',
      relatedEntityId: selectedDebt?.id || ''
    });
    setNotificationOpen(true);
  };

  const requestApprove = () => {
    if (!selectedPayment) {
      onShowPopup({
        title: 'انتخاب پرداخت لازم است',
        message: 'برای تأیید، یک پرداخت را از جدول انتخاب کن.',
        tone: 'info'
      });
      return;
    }

    onApprovePayment(selectedPayment.id);
  };

  const requestReject = () => {
    if (!selectedPayment) {
      onShowPopup({
        title: 'انتخاب پرداخت لازم است',
        message: 'ابتدا یک پرداخت را انتخاب کن.',
        tone: 'info'
      });
      return;
    }

    setRejectReason('');
    setRejectOpen(true);
  };

  return (
    <div className="stack-layout">
      <ActionRow
        primaryLabel="ایجاد بدهی جدید"
        secondaryLabel="ارسال اعلان دستی"
        ghostLabel="تأیید پرداخت"
        onPrimaryClick={() => setDebtOpen(true)}
        onSecondaryClick={openNotification}
        onGhostClick={requestApprove}
      />

      <section className="glass-card detail-card">
        <div className="filters-row">
          <div className="selection-note">
            {selectedPayment ? `پرداخت انتخاب‌شده: ${selectedPayment.debtTitle}` : selectedDebt ? `بدهی انتخاب‌شده: ${selectedDebt.title}` : 'برای تأیید، رد یا اعلان، یک ردیف را انتخاب کن.'}
          </div>
          <div className="inline-actions">
            <button type="button" className="btn btn-secondary" onClick={onExportPayments}>دریافت خروجی</button>
            <button type="button" className="btn btn-ghost" onClick={requestReject}>رد پرداخت</button>
          </div>
        </div>
      </section>

      <DataTable
        title="پرداخت‌ها"
        columns={paymentColumns}
        rows={paymentRows}
        selectedRowId={selectedPayment?.id}
        onRowSelect={(row) => {
          setSelectedPayment(row);
          setSelectedDebt(null);
        }}
      />
      <DataTable
        title="وضعیت بدهی و اعلان"
        columns={debtColumns}
        rows={debtRows}
        selectedRowId={selectedDebt?.id}
        onRowSelect={(row) => {
          setSelectedDebt(row);
          setSelectedPayment(null);
        }}
      />

      <FormModal open={debtOpen} title="ایجاد بدهی جدید" onClose={() => setDebtOpen(false)}>
        <form
          className="form-grid"
          onSubmit={async (event) => {
            event.preventDefault();
            await onCreateDebt({
              ...debtForm,
              issuedAt: parseJalaliInputToGregorian(debtForm.issuedAt),
              dueDate: debtForm.dueDate ? parseJalaliInputToGregorian(debtForm.dueDate) : ''
            });
            setDebtOpen(false);
            setDebtForm(debtDefaults);
          }}
        >
          <input className="text-input" placeholder="نام سازمان" value={debtForm.organization} onChange={(event) => setDebtForm({ ...debtForm, organization: event.target.value })} required />
          <input className="text-input" placeholder="عنوان بدهی" value={debtForm.title} onChange={(event) => setDebtForm({ ...debtForm, title: event.target.value })} required />
          <input className="text-input" type="number" min="1" placeholder="مبلغ" value={debtForm.totalAmount} onChange={(event) => setDebtForm({ ...debtForm, totalAmount: event.target.value })} required />
          <input className="text-input" placeholder="تاریخ صدور شمسی، مثل ۱۴۰۴/۰۱/۱۰" value={debtForm.issuedAt} onChange={(event) => setDebtForm({ ...debtForm, issuedAt: event.target.value })} required />
          <input className="text-input" placeholder="تاریخ سررسید شمسی، مثل ۱۴۰۴/۰۱/۲۰" value={debtForm.dueDate} onChange={(event) => setDebtForm({ ...debtForm, dueDate: event.target.value })} />
          <textarea className="text-input" placeholder="شرح" value={debtForm.description} onChange={(event) => setDebtForm({ ...debtForm, description: event.target.value })} />
          <div className="modal-actions">
            <button type="submit" className="btn btn-primary">ثبت بدهی</button>
            <button type="button" className="btn btn-secondary" onClick={() => setDebtOpen(false)}>لغو</button>
          </div>
        </form>
      </FormModal>

      <FormModal open={notificationOpen} title="ارسال اعلان دستی" onClose={() => setNotificationOpen(false)}>
        <form
          className="form-grid"
          onSubmit={async (event) => {
            event.preventDefault();
            await onSendNotification(notificationForm);
            setNotificationOpen(false);
            setNotificationForm(notificationDefaults);
          }}
        >
          <input className="text-input" placeholder="نام سازمان" value={notificationForm.organization} onChange={(event) => setNotificationForm({ ...notificationForm, organization: event.target.value })} required />
          <input className="text-input" placeholder="موضوع اعلان" value={notificationForm.subject} onChange={(event) => setNotificationForm({ ...notificationForm, subject: event.target.value })} required />
          <textarea className="text-input" placeholder="متن پیام" value={notificationForm.body} onChange={(event) => setNotificationForm({ ...notificationForm, body: event.target.value })} required />
          <select className="text-input" value={notificationForm.channel} onChange={(event) => setNotificationForm({ ...notificationForm, channel: event.target.value })}>
            <option value="درون سامانه">درون سامانه</option>
            <option value="رایانامه">رایانامه</option>
            <option value="پیامک">پیامک</option>
          </select>
          <div className="modal-actions">
            <button type="submit" className="btn btn-primary">ارسال</button>
            <button type="button" className="btn btn-secondary" onClick={() => setNotificationOpen(false)}>لغو</button>
          </div>
        </form>
      </FormModal>

      <PopupDialog
        open={rejectOpen}
        title="رد پرداخت"
        message="دلیل رد پرداخت را وارد کن."
        tone="danger"
        primaryLabel="ثبت رد"
        secondaryLabel="انصراف"
        onPrimaryClick={async () => {
          if (!rejectReason.trim()) {
            return;
          }

          await onRejectPayment(selectedPayment.id, rejectReason.trim());
          setRejectOpen(false);
          setRejectReason('');
        }}
        onSecondaryClick={() => {
          setRejectOpen(false);
          setRejectReason('');
        }}
        onClose={() => {
          setRejectOpen(false);
          setRejectReason('');
        }}
      >
        <textarea
          className="text-input"
          placeholder="مثلا: رسید ناخوانا است یا مبلغ با بدهی هم‌خوانی ندارد."
          value={rejectReason}
          onChange={(event) => setRejectReason(event.target.value)}
        />
      </PopupDialog>
    </div>
  );
}
