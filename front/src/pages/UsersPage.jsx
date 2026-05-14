import { useMemo, useState } from 'react';
import { ActionRow } from '../components/ActionRow.jsx';
import { DataTable } from '../components/DataTable.jsx';
import { FormModal } from '../components/FormModal.jsx';
import { PopupDialog } from '../components/PopupDialog.jsx';
import { formatPersianDate } from '../features/dates.js';

const defaultForm = {
  name: '',
  username: '',
  email: '',
  mobile: '',
  role: 'کاربر',
  status: 'فعال',
  organization: ''
};

export function UsersPage({ users, onCreateUser, onUpdateUser, onDeleteUser, onExportUsers, onShowPopup }) {
  const [selectedUser, setSelectedUser] = useState(null);
  const [query, setQuery] = useState('');
  const [form, setForm] = useState(defaultForm);
  const [mode, setMode] = useState('create');
  const [open, setOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const filteredUsers = useMemo(() => {
    const normalizedQuery = query.trim();
    if (!normalizedQuery) {
      return users;
    }

    return users.filter((user) =>
      [user.name, user.email, user.role, user.status, user.organization].some((value) => value?.includes(normalizedQuery))
    );
  }, [query, users]);

  const tableRows = useMemo(
    () =>
      filteredUsers.map((user) => ({
        ...user,
        joinedAt: formatPersianDate(user.joinedAt)
      })),
    [filteredUsers]
  );

  const openCreate = () => {
    setMode('create');
    setForm(defaultForm);
    setOpen(true);
  };

  const openEdit = () => {
    if (!selectedUser) {
      onShowPopup({
        title: 'انتخاب کاربر لازم است',
        message: 'ابتدا یک کاربر را از جدول انتخاب کن.',
        tone: 'info'
      });
      return;
    }

    setMode('edit');
    setForm({
      name: selectedUser.name,
      username: selectedUser.username,
      email: selectedUser.email || '',
      mobile: selectedUser.mobile || '',
      role: selectedUser.role,
      status: selectedUser.status,
      organization: selectedUser.organization || ''
    });
    setOpen(true);
  };

  const submit = async (event) => {
    event.preventDefault();

    if (mode === 'create') {
      await onCreateUser(form);
    } else {
      await onUpdateUser(selectedUser.id, form);
    }

    setOpen(false);
    setForm(defaultForm);
  };

  const requestDelete = () => {
    if (!selectedUser) {
      onShowPopup({
        title: 'انتخاب کاربر لازم است',
        message: 'ابتدا یک کاربر را انتخاب کن.',
        tone: 'info'
      });
      return;
    }

    setConfirmDeleteOpen(true);
  };

  const columns = [
    { key: 'name', label: 'نام' },
    { key: 'organization', label: 'سازمان' },
    { key: 'email', label: 'رایانامه' },
    { key: 'role', label: 'نقش' },
    { key: 'status', label: 'وضعیت' },
    { key: 'joinedAt', label: 'تاریخ ثبت‌نام' }
  ];

  return (
    <div className="stack-layout">
      <ActionRow
        primaryLabel="افزودن کاربر"
        secondaryLabel="تخصیص نقش"
        ghostLabel="جستجو و فیلتر"
        onPrimaryClick={openCreate}
        onSecondaryClick={openEdit}
        onGhostClick={() => document.getElementById('users-search')?.focus()}
      />

      <section className="glass-card detail-card">
        <div className="filters-row">
          <input
            id="users-search"
            className="text-input"
            placeholder="جستجو بر اساس نام، سازمان، رایانامه، نقش یا وضعیت"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <div className="selection-note">
            {selectedUser ? `کاربر انتخاب‌شده: ${selectedUser.name}` : 'برای ویرایش یا حذف، یک ردیف را انتخاب کن.'}
          </div>
        </div>
      </section>

      <DataTable
        title="فهرست کاربران"
        columns={columns}
        rows={tableRows}
        selectedRowId={selectedUser?.id}
        onRowSelect={setSelectedUser}
      />

      <section className="glass-card detail-card">
        <div className="section-head">
          <h3>اقدام‌های سریع سوپرادمین</h3>
        </div>
        <div className="quick-grid">
          <button type="button" className="quick-action" onClick={openCreate}>ایجاد کاربر جدید</button>
          <button type="button" className="quick-action" onClick={openEdit}>ویرایش کاربر</button>
          <button type="button" className="quick-action" onClick={requestDelete}>حذف کاربر</button>
          <button type="button" className="quick-action" onClick={onExportUsers}>گزارش فعالیت‌ها</button>
        </div>
      </section>

      <FormModal open={open} title={mode === 'create' ? 'ایجاد کاربر جدید' : 'ویرایش کاربر'} onClose={() => setOpen(false)}>
        <form className="form-grid" onSubmit={submit}>
          <input className="text-input" placeholder="نام کامل" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
          <input className="text-input" placeholder="نام کاربری" value={form.username} onChange={(event) => setForm({ ...form, username: event.target.value })} required />
          <input className="text-input" placeholder="نام سازمان (برای کاربر سازمانی)" value={form.organization} onChange={(event) => setForm({ ...form, organization: event.target.value })} />
          <input className="text-input" placeholder="رایانامه" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
          <input className="text-input" placeholder="شماره تماس" value={form.mobile} onChange={(event) => setForm({ ...form, mobile: event.target.value })} />
          <select className="text-input" value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
            <option value="سوپرادمین">سوپرادمین</option>
            <option value="مدیر">مدیر</option>
            <option value="کاربر">کاربر</option>
          </select>
          <select className="text-input" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
            <option value="فعال">فعال</option>
            <option value="غیرفعال">غیرفعال</option>
          </select>
          <div className="modal-actions">
            <button type="submit" className="btn btn-primary">ذخیره</button>
            <button type="button" className="btn btn-secondary" onClick={() => setOpen(false)}>لغو</button>
          </div>
        </form>
      </FormModal>

      <PopupDialog
        open={confirmDeleteOpen}
        title="حذف کاربر"
        message={selectedUser ? `کاربر ${selectedUser.name} حذف شود؟ این عملیات قابل بازگشت نیست.` : ''}
        tone="danger"
        primaryLabel="حذف"
        secondaryLabel="انصراف"
        onPrimaryClick={async () => {
          await onDeleteUser(selectedUser.id);
          setSelectedUser(null);
          setConfirmDeleteOpen(false);
        }}
        onSecondaryClick={() => setConfirmDeleteOpen(false)}
        onClose={() => setConfirmDeleteOpen(false)}
      />
    </div>
  );
}
