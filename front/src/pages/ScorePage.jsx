import { useState } from 'react';
import { ActionRow } from '../components/ActionRow.jsx';
import { DataTable } from '../components/DataTable.jsx';
import { FormModal } from '../components/FormModal.jsx';

const criterionDefaults = {
  title: '',
  description: '',
  axis: 'مالی',
  dataType: 'عددی',
  weight: '10',
  status: 'فعال',
  requiresDocument: false
};

export function ScorePage({ scorecards, onCreateCriterion, onRecalculateRankings, onExportScores, onShowPopup }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(criterionDefaults);

  const columns = [
    { key: 'organization', label: 'سازمان' },
    { key: 'period', label: 'دوره' },
    { key: 'totalScore', label: 'امتیاز کل' },
    { key: 'rank', label: 'رتبه' },
    { key: 'financeScore', label: 'مالی' },
    { key: 'innovationScore', label: 'نوآوری' },
    { key: 'hrScore', label: 'منابع انسانی' }
  ];

  return (
    <div className="stack-layout">
      <ActionRow
        primaryLabel="ایجاد معیار جدید"
        secondaryLabel="محاسبه امتیاز"
        ghostLabel="تولید رتبه‌بندی"
        onPrimaryClick={() => setOpen(true)}
        onSecondaryClick={() =>
          onShowPopup({
            title: 'محاسبه امتیاز در این فاز محدود است',
            message: 'برای محاسبه امتیاز باید ابتدا داده‌های ارزیابی و جدول score_result ثبت شده باشند.',
            tone: 'info'
          })
        }
        onGhostClick={onRecalculateRankings}
      />
      <DataTable title="نتیجه امتیاز و رتبه" columns={columns} rows={scorecards} />
      <section className="glass-card detail-card">
        <div className="section-head">
          <h3>گردش کار دوره ارزیابی</h3>
          <button type="button" className="btn btn-secondary" onClick={onExportScores}>دریافت گزارش</button>
        </div>
        <div className="timeline">
          <div>تعریف معیار و وزن‌ها</div>
          <div>ایجاد دوره و باز کردن ارزیابی</div>
          <div>ارسال مستندات توسط سازمان</div>
          <div>تأیید مدیر و محاسبه امتیاز</div>
          <div>نهایی‌سازی و ثبت تصویر دوره‌ای</div>
        </div>
      </section>

      <FormModal open={open} title="ایجاد معیار جدید" onClose={() => setOpen(false)}>
        <form
          className="form-grid"
          onSubmit={async (event) => {
            event.preventDefault();
            await onCreateCriterion(form);
            setOpen(false);
            setForm(criterionDefaults);
          }}
        >
          <input className="text-input" placeholder="عنوان معیار" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required />
          <textarea className="text-input" placeholder="توضیح معیار" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
          <select className="text-input" value={form.axis} onChange={(event) => setForm({ ...form, axis: event.target.value })}>
            <option value="مالی">مالی</option>
            <option value="نوآوری">نوآوری</option>
            <option value="منابع انسانی">منابع انسانی</option>
            <option value="عملکرد">عملکرد</option>
          </select>
          <select className="text-input" value={form.dataType} onChange={(event) => setForm({ ...form, dataType: event.target.value })}>
            <option value="عددی">عددی</option>
            <option value="متنی">متنی</option>
            <option value="انتخابی">انتخابی</option>
          </select>
          <input className="text-input" type="number" min="0" max="100" value={form.weight} onChange={(event) => setForm({ ...form, weight: event.target.value })} required />
          <label className="checkbox-row">
            <input type="checkbox" checked={form.requiresDocument} onChange={(event) => setForm({ ...form, requiresDocument: event.target.checked })} />
            <span>مستندات برای این معیار اجباری است</span>
          </label>
          <div className="modal-actions">
            <button type="submit" className="btn btn-primary">ثبت معیار</button>
            <button type="button" className="btn btn-secondary" onClick={() => setOpen(false)}>لغو</button>
          </div>
        </form>
      </FormModal>
    </div>
  );
}
