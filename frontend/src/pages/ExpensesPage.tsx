import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { useLocation, useNavigate } from 'react-router-dom';
import { Eye, Paperclip, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import DataTable from '@/components/common/DataTable';
import { formatCurrency } from '@/utils/format';
import { toast } from '@/store/toast';

type PaymentMode = 'CASH' | 'UPI' | 'BANK TRANSFER' | 'CARD' | 'CHEQUE';

interface Expense {
  id: string;
  date: string;
  category: string;
  description: string;
  amount: number;
  gst: number;
  paymentMode: PaymentMode;
  reference: string;
  supplier: string;
  attachmentName: string | null;
}

type FormState = {
  date: string;
  category: string;
  description: string;
  amount: string;
  gst: string;
  paymentMode: PaymentMode;
  reference: string;
  supplier: string;
  attachmentName: string | null;
};

const CATEGORIES = [
  'Office Rent',
  'Travel',
  'Utilities',
  'Office Supplies',
  'Meals & Entertainment',
  'Marketing',
  'Professional Fees',
  'Other',
];
const PAYMENT_MODES: PaymentMode[] = ['CASH', 'UPI', 'BANK TRANSFER', 'CARD', 'CHEQUE'];
const SUPPLIERS = ['None', 'Delhi Enterprises Pvt Ltd', 'Mumbai Traders', 'Office Supplies Co.', 'Other'];

const today = () => new Date().toISOString().slice(0, 10);

const emptyForm = (): FormState => ({
  date: today(),
  category: '',
  description: '',
  amount: '',
  gst: '',
  paymentMode: 'CASH',
  reference: '',
  supplier: 'None',
  attachmentName: null,
});

const INITIAL_EXPENSES: Expense[] = [
  {
    id: 'exp-1',
    date: '2026-11-18',
    category: 'Office Rent',
    description: 'Monthly office rent — November 2026',
    amount: 15000,
    gst: 500,
    paymentMode: 'CASH',
    reference: 'RENT-NOV-26',
    supplier: 'None',
    attachmentName: 'rent-receipt-nov.pdf',
  },
  {
    id: 'exp-2',
    date: '2026-11-13',
    category: 'Travel',
    description: 'Client visit travel — Delhi',
    amount: 2500,
    gst: 0,
    paymentMode: 'UPI',
    reference: 'TRV-1103',
    supplier: 'None',
    attachmentName: null,
  },
];

function displayDate(value: string) {
  return new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

const inputClass =
  'h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-slate-600 dark:bg-slate-700 dark:text-white';
const labelClass = 'mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300';
const errorClass = 'mt-1 text-xs text-red-600';

interface ExpenseModalProps {
  open: boolean;
  editingId: string | null;
  initial: FormState;
  onClose: () => void;
  onSave: (form: FormState) => void;
}

function ExpenseModal({ open, editingId, initial, onClose, onSave }: ExpenseModalProps) {
  const [form, setForm] = useState<FormState>(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setForm(initial);
      setErrors({});
      if (fileRef.current) fileRef.current.value = '';
    }
  }, [open, initial]);

  if (!open) return null;

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: Partial<Record<keyof FormState, string>> = {};
    if (!form.date) nextErrors.date = 'Date is required.';
    if (!form.category) nextErrors.category = 'Select a category.';
    const amount = Number(form.amount);
    if (!form.amount || Number.isNaN(amount) || amount <= 0) nextErrors.amount = 'Enter an amount greater than zero.';
    const gst = form.gst === '' ? 0 : Number(form.gst);
    if (Number.isNaN(gst) || gst < 0) nextErrors.gst = 'GST paid cannot be negative.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) onSave(form);
  };

  return (
    <div className="fixed inset-0 z-40 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 py-8" role="dialog" aria-modal="true" aria-labelledby="expense-modal-title">
      <div className="w-full max-w-2xl rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-800">
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-700">
          <div>
            <h2 id="expense-modal-title" className="text-lg font-semibold text-slate-900 dark:text-white">
              {editingId ? 'Edit expense' : 'Record expense'}
            </h2>
            <p className="mt-1 text-sm text-slate-500">The bill/receipt image or PDF can be attached for your records.</p>
          </div>
          <button onClick={onClose} aria-label="Close" className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-700">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={submit}>
          <div className="grid gap-4 px-6 py-5 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="expense-date">Date <span className="text-red-500">*</span></label>
              <input id="expense-date" type="date" className={inputClass} value={form.date} onChange={(e) => set('date', e.target.value)} />
              {errors.date && <p className={errorClass}>{errors.date}</p>}
            </div>
            <div>
              <label className={labelClass} htmlFor="expense-amount">Amount (₹) <span className="text-red-500">*</span></label>
              <input id="expense-amount" type="number" min="0" step="0.01" placeholder="0.00" className={inputClass} value={form.amount} onChange={(e) => set('amount', e.target.value)} />
              {errors.amount && <p className={errorClass}>{errors.amount}</p>}
            </div>
            <div>
              <label className={labelClass} htmlFor="expense-payment">Payment mode</label>
              <select id="expense-payment" className={inputClass} value={form.paymentMode} onChange={(e) => set('paymentMode', e.target.value as PaymentMode)}>
                {PAYMENT_MODES.map((m) => <option key={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className={labelClass} htmlFor="expense-category">Category <span className="text-red-500">*</span></label>
              <select id="expense-category" className={inputClass} value={form.category} onChange={(e) => set('category', e.target.value)}>
                <option value="">- Select -</option>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
              {errors.category && <p className={errorClass}>{errors.category}</p>}
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass} htmlFor="expense-reference">Reference (bill no / voucher no)</label>
              <input id="expense-reference" className={inputClass} placeholder="e.g. BILL-1234" value={form.reference} onChange={(e) => set('reference', e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass} htmlFor="expense-description">Description</label>
              <textarea id="expense-description" rows={2} className={`${inputClass} h-auto py-2`} placeholder="What was this expense for?" value={form.description} onChange={(e) => set('description', e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass} htmlFor="expense-bill">Bill attachment (image or PDF)</label>
              <input
                ref={fileRef}
                id="expense-bill"
                type="file"
                accept="image/*,application/pdf"
                className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-md file:border file:border-slate-300 file:bg-slate-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-slate-700 hover:file:bg-slate-100 dark:text-slate-300 dark:file:border-slate-600 dark:file:bg-slate-700 dark:file:text-slate-200"
                onChange={(e) => set('attachmentName', e.target.files?.[0]?.name ?? null)}
              />
              {form.attachmentName && <p className="mt-1 text-xs text-emerald-600">Selected: {form.attachmentName}</p>}
            </div>
            <div>
              <label className={labelClass} htmlFor="expense-gst">GST paid (₹)</label>
              <input id="expense-gst" type="number" min="0" step="0.01" placeholder="0.00" className={inputClass} value={form.gst} onChange={(e) => set('gst', e.target.value)} />
              {errors.gst && <p className={errorClass}>{errors.gst}</p>}
            </div>
            <div>
              <label className={labelClass} htmlFor="expense-supplier">Supplier (optional)</label>
              <select id="expense-supplier" className={inputClass} value={form.supplier} onChange={(e) => set('supplier', e.target.value)}>
                {SUPPLIERS.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 rounded-b-xl border-t border-slate-100 bg-slate-50 px-6 py-4 dark:border-slate-700 dark:bg-slate-800/50">
            <button type="button" onClick={onClose} className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-200">
              Cancel
            </button>
            <button type="submit" className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700">
              {editingId ? 'Save changes' : 'Save expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function ExpensesPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [expenses, setExpenses] = useState<Expense[]>(() => {
    try {
      const stored = localStorage.getItem('quoteBill.expenses');
      return stored ? (JSON.parse(stored) as Expense[]) : INITIAL_EXPENSES;
    } catch {
      return INITIAL_EXPENSES;
    }
  });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const pageSize = 10;

  useEffect(() => {
    try {
      localStorage.setItem('quoteBill.expenses', JSON.stringify(expenses));
    } catch {
      /* storage may be unavailable (private mode) */
    }
  }, [expenses]);

  useEffect(() => {
    const state = location.state as { openExpenseModal?: boolean } | null;
    if (state?.openExpenseModal) {
      setEditingId(null);
      setForm(emptyForm());
      setModalOpen(true);
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location, navigate]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return expenses;
    return expenses.filter((e) =>
      [e.category, e.description, e.supplier, e.reference, e.paymentMode].some((v) => v.toLowerCase().includes(q)),
    );
  }, [expenses, search]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pages);
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm());
    setModalOpen(true);
  };

  const openEdit = (expense: Expense) => {
    setEditingId(expense.id);
    setForm({
      date: expense.date,
      category: expense.category,
      description: expense.description,
      amount: String(expense.amount),
      gst: String(expense.gst || ''),
      paymentMode: expense.paymentMode,
      reference: expense.reference,
      supplier: expense.supplier,
      attachmentName: expense.attachmentName,
    });
    setModalOpen(true);
  };

  const saveExpense = (value: FormState) => {
    const record: Expense = {
      id: editingId ?? `exp-${Date.now()}`,
      date: value.date,
      category: value.category,
      description: value.description.trim(),
      amount: Number(value.amount),
      gst: value.gst === '' ? 0 : Number(value.gst),
      paymentMode: value.paymentMode,
      reference: value.reference.trim(),
      supplier: value.supplier,
      attachmentName: value.attachmentName,
    };
    setExpenses((prev) => (editingId ? prev.map((e) => (e.id === editingId ? record : e)) : [record, ...prev]));
    setModalOpen(false);
    toast.success(editingId ? 'Expense updated.' : 'Expense recorded.');
  };

  const removeExpense = (expense: Expense) => {
    setExpenses((prev) => prev.filter((e) => e.id !== expense.id));
    toast.success('Expense deleted.');
  };

  const columns: ColumnDef<Expense>[] = [
    { header: 'Date', accessorKey: 'date', cell: (c) => displayDate(c.getValue<string>()) },
    { header: 'Category', accessorKey: 'category', cell: (c) => <span className="font-medium text-slate-800 dark:text-slate-100">{c.getValue<string>()}</span> },
    { header: 'Description', accessorKey: 'description', cell: (c) => <span className="max-w-xs truncate text-slate-600 dark:text-slate-300">{c.getValue<string>() || '—'}</span> },
    { header: 'Amount', accessorKey: 'amount', cell: (c) => <span className="font-semibold text-slate-900 dark:text-white">{formatCurrency(c.getValue<number>())}</span> },
    { header: 'GST paid', accessorKey: 'gst', cell: (c) => formatCurrency(c.getValue<number>()) },
    { header: 'Payment mode', accessorKey: 'paymentMode', cell: (c) => c.getValue<string>() },
    { header: 'Supplier', accessorKey: 'supplier', cell: (c) => c.getValue<string>() || '—' },
    {
      header: 'Bill',
      accessorKey: 'attachmentName',
      cell: (c) => {
        const name = c.getValue<string | null>();
        return name
          ? <span className="inline-flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400"><Paperclip size={13} /> Attached</span>
          : <span className="text-slate-400">—</span>;
      },
    },
    {
      header: 'Actions',
      id: 'actions',
      cell: (c) => {
        const expense = c.row.original;
        return (
          <div className="flex items-center gap-1">
            {expense.attachmentName && (
              <button title={`Attachment: ${expense.attachmentName}`} className="rounded p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700">
                <Eye size={15} />
              </button>
            )}
            <button aria-label={`Edit ${expense.category}`} title="Edit" onClick={() => openEdit(expense)} className="rounded p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-700">
              <Pencil size={15} />
            </button>
            <button aria-label={`Delete ${expense.category}`} title="Delete" onClick={() => removeExpense(expense)} className="rounded p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-slate-700">
              <Trash2 size={15} />
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div>
      <PageHeader
        title="Expenses"
        subtitle="Business spend with bill attachments, category, description and GST."
      />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search category, description, supplier…"
            aria-label="Search expenses"
            className="h-9 w-full rounded-md border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none placeholder:text-slate-400 focus:border-blue-500 dark:border-slate-600 dark:bg-slate-800"
          />
        </div>
        <button onClick={openCreate} className="flex h-9 items-center gap-1.5 rounded-md bg-blue-600 px-3 text-sm font-medium text-white shadow-sm hover:bg-blue-700">
          <Plus size={16} /> Record expense
        </button>
      </div>

      <div className="mb-2 text-xs text-slate-500">
        {filtered.length} expense{filtered.length === 1 ? '' : 's'} · page {currentPage} of {pages}
      </div>

      <DataTable
        columns={columns}
        data={visible}
        emptyMessage={search ? 'No expenses match your search.' : 'No expenses recorded yet. Use “Record expense” to add one.'}
        pagination={{ page: currentPage, pageSize, total: filtered.length, onPageChange: setPage }}
      />

      <ExpenseModal open={modalOpen} editingId={editingId} initial={form} onClose={() => setModalOpen(false)} onSave={saveExpense} />
    </div>
  );
}
