import { useMemo, useRef, useState } from 'react';
import { ActionRow } from '../components/ActionRow.jsx';
import { DataTable } from '../components/DataTable.jsx';
import { FormModal } from '../components/FormModal.jsx';
import { formatPersianDate, formatPersianDateTime, parseJalaliInputToGregorian } from '../features/dates.js';

const contractFormDefaults = {
  organization: '',
  organizationType: 'شرکت',
  contractType: 'اجاره',
  startDate: '',
  endDate: '',
  amount: '',
  status: 'فعال',
  allocatedSpace: '',
  paymentStatus: 'در انتظار'
};

const debtFormDefaults = {
  organization: '',
  organizationType: 'شرکت',
  contractId: '',
  title: '',
  description: '',
  totalAmount: '',
  issuedAt: '',
  dueDate: '',
  status: 'فعال',
  creationMethod: 'دستی',
  paymentPlanType: 'یک‌جا'
};

export function ContractsPage({ contracts, debts, onCreateContract, onCreateDebt, onExportContracts, onUploadFiles }) {
  const [selectedContract, setSelectedContract] = useState(null);
  const [selectedDebt, setSelectedDebt] = useState(null);
  const [contractOpen, setContractOpen] = useState(false);
  const [debtOpen, setDebtOpen] = useState(false);
  const [contractForm, setContractForm] = useState(contractFormDefaults);
  const [debtForm, setDebtForm] = useState(debtFormDefaults);
  const uploadRef = useRef(null);

  const contractColumns = [
    { key: 'organization', label: 'سازمان' },
    { key: 'contractType', label: 'نوع قرارداد' },
    { key: 'startDate', label: 'شروع' },
    { key: 'endDate', label: 'پایان' },
    { key: 'status', label: 'وضعیت' },
    { key: 'paymentStatus', label: 'وضعیت پرداخت' }
  ];

  const debtColumns = [
    { key: 'organization', label: 'سازمان' },
    { key: 'title', label: 'عنوان بدهی' },
    { key: 'totalAmount', label: 'مبلغ کل' },
    { key: 'status', label: 'وضعیت' },
    { key: 'nextDueDate', label: 'نزدیک‌ترین سررسید' },
    { key: 'balance', label: 'مانده' }
  ];

  const selectedInfo = useMemo(() => {
    if (selectedContract) {
      return `قرارداد انتخاب‌شده: ${selectedContract.organization}`;
    }
    if (selectedDebt) {
      return `بدهی انتخاب‌شده: ${selectedDebt.title}`;
    }
    return 'برای عملیات سریع، قرارداد یا بدهی موردنظر را از جدول انتخاب کن.';
  }, [selectedContract, selectedDebt]);

  const contractRows = useMemo(
    () =>
      contracts.map((contract) => ({
        ...contract,
        startDate: formatPersianDate(contract.startDate),
        endDate: formatPersianDate(contract.endDate)
      })),
    [contracts]
  );

  const debtRows = useMemo(
    () =>
      debts.map((debt) => ({
        ...debt,
        issuedAt: formatPersianDate(debt.issuedAt),
        nextDueDate: formatPersianDate(debt.nextDueDate),
        lastNotification: formatPersianDateTime(debt.lastNotification)
      })),
    [debts]
  );

  const openDebtForm = () => {
    setDebtForm({
      ...debtFormDefaults,
      organization: selectedContract?.organization || selectedDebt?.organization || '',
      contractId: selectedContract?.id || ''
    });
    setDebtOpen(true);
  };

  return (
    <div className="stack-layout">
      <ActionRow
        primaryLabel="ثبت قرارداد جدید"
        secondaryLabel="گزارش وضعیت قراردادها"
        ghostLabel="بارگذاری فایل"
        onPrimaryClick={() => setContractOpen(true)}
        onSecondaryClick={onExportContracts}
        onGhostClick={() => uploadRef.current?.click()}
      />

      <input ref={uploadRef} type="file" hidden multiple onChange={(event) => onUploadFiles(Array.from(event.target.files || []))} />

      <section className="glass-card detail-card">
        <div className="filters-row">
          <div className="selection-note">{selectedInfo}</div>
          <button type="button" className="btn btn-secondary" onClick={openDebtForm}>ایجاد بدهی برای مورد انتخاب‌شده</button>
        </div>
      </section>

      <DataTable
        title="فهرست قراردادها"
        columns={contractColumns}
        rows={contractRows}
        selectedRowId={selectedContract?.id}
        onRowSelect={(row) => {
          setSelectedContract(row);
          setSelectedDebt(null);
        }}
      />
      <DataTable
        title="پیشخوان بدهی‌ها"
        columns={debtColumns}
        rows={debtRows}
        selectedRowId={selectedDebt?.id}
        onRowSelect={(row) => {
          setSelectedDebt(row);
          setSelectedContract(null);
        }}
      />

      <FormModal open={contractOpen} title="ثبت قرارداد جدید" onClose={() => setContractOpen(false)}>
        <form
          className="form-grid"
          onSubmit={async (event) => {
            event.preventDefault();
            await onCreateContract({
              ...contractForm,
              startDate: parseJalaliInputToGregorian(contractForm.startDate),
              endDate: parseJalaliInputToGregorian(contractForm.endDate)
            });
            setContractOpen(false);
            setContractForm(contractFormDefaults);
          }}
        >
          <input className="text-input" placeholder="نام سازمان" value={contractForm.organization} onChange={(event) => setContractForm({ ...contractForm, organization: event.target.value })} required />
          <select className="text-input" value={contractForm.organizationType} onChange={(event) => setContractForm({ ...contractForm, organizationType: event.target.value })}>
            <option value="شرکت">شرکت</option>
            <option value="هسته">هسته</option>
          </select>
          <select className="text-input" value={contractForm.contractType} onChange={(event) => setContractForm({ ...contractForm, contractType: event.target.value })}>
            <option value="اجاره">اجاره</option>
            <option value="خدمات">خدمات</option>
            <option value="سایر">سایر</option>
          </select>
          <input className="text-input" placeholder="تاریخ شروع شمسی، مثل ۱۴۰۴/۰۱/۰۱" value={contractForm.startDate} onChange={(event) => setContractForm({ ...contractForm, startDate: event.target.value })} required />
          <input className="text-input" placeholder="تاریخ پایان شمسی، مثل ۱۴۰۴/۱۲/۲۹" value={contractForm.endDate} onChange={(event) => setContractForm({ ...contractForm, endDate: event.target.value })} required />
          <input className="text-input" type="number" min="1" placeholder="مبلغ" value={contractForm.amount} onChange={(event) => setContractForm({ ...contractForm, amount: event.target.value })} required />
          <input className="text-input" placeholder="فضای تخصیص‌یافته" value={contractForm.allocatedSpace} onChange={(event) => setContractForm({ ...contractForm, allocatedSpace: event.target.value })} />
          <select className="text-input" value={contractForm.status} onChange={(event) => setContractForm({ ...contractForm, status: event.target.value })}>
            <option value="فعال">فعال</option>
            <option value="در حال تمدید">در حال تمدید</option>
            <option value="منقضی">منقضی</option>
          </select>
          <div className="modal-actions">
            <button type="submit" className="btn btn-primary">ثبت</button>
            <button type="button" className="btn btn-secondary" onClick={() => setContractOpen(false)}>لغو</button>
          </div>
        </form>
      </FormModal>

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
            setDebtForm(debtFormDefaults);
          }}
        >
          <input className="text-input" placeholder="نام سازمان" value={debtForm.organization} onChange={(event) => setDebtForm({ ...debtForm, organization: event.target.value })} required />
          <input className="text-input" placeholder="عنوان بدهی" value={debtForm.title} onChange={(event) => setDebtForm({ ...debtForm, title: event.target.value })} required />
          <input className="text-input" type="number" min="1" placeholder="مبلغ کل" value={debtForm.totalAmount} onChange={(event) => setDebtForm({ ...debtForm, totalAmount: event.target.value })} required />
          <input className="text-input" placeholder="تاریخ صدور شمسی، مثل ۱۴۰۴/۰۱/۰۵" value={debtForm.issuedAt} onChange={(event) => setDebtForm({ ...debtForm, issuedAt: event.target.value })} required />
          <input className="text-input" placeholder="تاریخ سررسید شمسی، مثل ۱۴۰۴/۰۱/۳۰" value={debtForm.dueDate} onChange={(event) => setDebtForm({ ...debtForm, dueDate: event.target.value })} />
          <textarea className="text-input" placeholder="شرح" value={debtForm.description} onChange={(event) => setDebtForm({ ...debtForm, description: event.target.value })} />
          <div className="modal-actions">
            <button type="submit" className="btn btn-primary">ثبت بدهی</button>
            <button type="button" className="btn btn-secondary" onClick={() => setDebtOpen(false)}>لغو</button>
          </div>
        </form>
      </FormModal>
    </div>
  );
}
