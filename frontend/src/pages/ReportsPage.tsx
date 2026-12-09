import { ReactNode } from 'react';
import { ColumnDef } from '@tanstack/react-table';
import {
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import PageHeader from '@/components/common/PageHeader';
import StatCard from '@/components/common/StatCard';
import DataTable from '@/components/common/DataTable';
import StatusBadge from '@/components/common/StatusBadge';
import { formatCurrency } from '@/utils/format';

interface TrendPoint {
  month: string;
  invoiced: number;
  received: number;
  quoted: number;
}

const TREND: TrendPoint[] = [
  { month: 'Dec 25', invoiced: 42000, received: 30000, quoted: 25000 },
  { month: 'Jan 26', invoiced: 51000, received: 42000, quoted: 33000 },
  { month: 'Feb 26', invoiced: 38500, received: 35000, quoted: 40000 },
  { month: 'Mar 26', invoiced: 62000, received: 48000, quoted: 30000 },
  { month: 'Apr 26', invoiced: 58000, received: 55000, quoted: 45000 },
  { month: 'May 26', invoiced: 74000, received: 62000, quoted: 52000 },
  { month: 'Jun 26', invoiced: 69000, received: 60000, quoted: 48000 },
  { month: 'Jul 26', invoiced: 82000, received: 70000, quoted: 60000 },
  { month: 'Aug 26', invoiced: 76000, received: 71000, quoted: 55000 },
  { month: 'Sep 26', invoiced: 91000, received: 80000, quoted: 70000 },
  { month: 'Oct 26', invoiced: 87000, received: 84000, quoted: 65000 },
  { month: 'Nov 26', invoiced: 105000, received: 92000, quoted: 78000 },
];

interface CustomerRow {
  customer: string;
  invoices: number;
  invoiced: number;
}

const TOP_CUSTOMERS: CustomerRow[] = [
  { customer: 'Delhi Enterprises Pvt Ltd', invoices: 3, invoiced: 31580 },
  { customer: 'Mumbai Traders', invoices: 2, invoiced: 18200 },
  { customer: 'Sunrise Industries', invoices: 1, invoiced: 10900 },
];

interface InvoiceRow {
  invoice: string;
  customer: string;
  date: string;
  total: number;
  balance: number;
  status: string;
}

const OUTSTANDING: InvoiceRow[] = [
  { invoice: 'INV-00001', customer: 'Delhi Enterprises Pvt Ltd', date: '12 Nov 2026', total: 60680, balance: 9500, status: 'OVERDUE' },
  { invoice: 'INV-00002', customer: 'Mumbai Traders', date: '02 Nov 2026', total: 18200, balance: 18200, status: 'OVERDUE' },
];

const STATUS_DATA = [
  { name: 'Paid', value: 2, color: '#10b981' },
  { name: 'Overdue', value: 2, color: '#ef4444' },
  { name: 'Draft', value: 1, color: '#94a3b8' },
];

const customerColumns: ColumnDef<CustomerRow>[] = [
  { header: 'Customer', accessorKey: 'customer', cell: (c) => <span className="font-medium text-slate-800 dark:text-slate-100">{c.getValue<string>()}</span> },
  { header: 'Invoices', accessorKey: 'invoices' },
  { header: 'Invoiced', accessorKey: 'invoiced', cell: (c) => <span className="font-semibold text-slate-900 dark:text-white">{formatCurrency(c.getValue<number>())}</span> },
];

const invoiceColumns: ColumnDef<InvoiceRow>[] = [
  { header: 'Invoice', accessorKey: 'invoice', cell: (c) => <span className="font-medium text-blue-600 dark:text-blue-400">{c.getValue<string>()}</span> },
  { header: 'Customer', accessorKey: 'customer' },
  { header: 'Date', accessorKey: 'date' },
  { header: 'Total', accessorKey: 'total', cell: (c) => formatCurrency(c.getValue<number>()) },
  { header: 'Balance due', accessorKey: 'balance', cell: (c) => <span className="font-semibold text-slate-900 dark:text-white">{formatCurrency(c.getValue<number>())}</span> },
  { header: 'Status', accessorKey: 'status', cell: (c) => <StatusBadge status={c.getValue<string>()} /> },
];

const axisMoney = (value: number) => (value >= 1000 ? `${Math.round(value / 1000)}k` : String(value));

function Card({ title, children, className = '' }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800 ${className}`}>
      <h2 className="mb-4 text-sm font-semibold text-slate-800 dark:text-slate-100">{title}</h2>
      {children}
    </section>
  );
}

export default function ReportsPage() {
  return (
    <div>
      <PageHeader title="Reports & Analytics" subtitle="Track everything in one place — sales, collections and outstanding invoices." />

      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Invoices" value={5} hint="Issued this financial year" />
        <StatCard label="Total invoiced" value={formatCurrency(60680)} hint="Across all customers" />
        <StatCard label="Received" value={formatCurrency(51180)} hint="Payments collected" />
        <StatCard label="Outstanding" value={formatCurrency(27700)} hint="2 open invoices" tone="warn" />
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <Card title="Invoiced · Received · Quoted" className="lg:col-span-3">
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={TREND} margin={{ top: 8, right: 12, bottom: 0, left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="month" fontSize={11} tick={{ fill: '#64748b' }} tickLine={false} axisLine={false} />
                <YAxis fontSize={11} tickFormatter={axisMoney} tick={{ fill: '#64748b' }} tickLine={false} axisLine={false} width={46} domain={[0, 120000]} />
                <Tooltip formatter={(value: number) => formatCurrency(value)} labelStyle={{ color: '#0f172a' }} />
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                <Line type="monotone" dataKey="invoiced" name="Invoiced" stroke="#2563eb" strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} />
                <Line type="monotone" dataKey="received" name="Received" stroke="#10b981" strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} />
                <Line type="monotone" dataKey="quoted" name="Quoted" stroke="#f59e0b" strokeWidth={2} dot={false} strokeDasharray="5 4" activeDot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Invoice status breakdown" className="lg:col-span-2">
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={STATUS_DATA} dataKey="value" nameKey="name" innerRadius={48} outerRadius={72} paddingAngle={3} stroke="none">
                  {STATUS_DATA.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                </Pie>
                <Tooltip formatter={(value: number) => `${value} invoice${value === 1 ? '' : 's'}`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2 text-center">
            {STATUS_DATA.map((entry) => (
              <div key={entry.name} className="rounded-md bg-slate-50 py-2 dark:bg-slate-700/40">
                <div className="text-lg font-semibold text-slate-900 dark:text-white">{entry.value}</div>
                <div className="text-[11px] uppercase tracking-wide text-slate-500">{entry.name}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-5">
        <Card title="Top customers by invoiced value" className="lg:col-span-3">
          <DataTable columns={customerColumns} data={TOP_CUSTOMERS} emptyMessage="No invoices yet." />
        </Card>

        <Card title="Outstanding invoices" className="lg:col-span-2">
          <DataTable columns={invoiceColumns} data={OUTSTANDING} emptyMessage="Nothing outstanding. Nice work!" />
        </Card>
      </div>
    </div>
  );
}
