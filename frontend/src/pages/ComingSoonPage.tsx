import { useLocation } from 'react-router-dom';
import { Construction } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';

const TITLES: Record<string, string> = {
  '/quotations': 'Quotations',
  '/invoices': 'Invoices',
  '/proforma-invoices': 'Proforma Invoices',
  '/purchase-orders': 'Purchase Orders',
  '/delivery-notes': 'Delivery Notes',
  '/payment-receipts': 'Payment Receipts',
  '/credit-notes': 'Credit Notes',
  '/debit-notes': 'Debit Notes',
  '/customers': 'Customers',
  '/suppliers': 'Suppliers',
  '/products': 'Products & Services',
  '/settings': 'Settings',
};

export default function ComingSoonPage() {
  const { pathname } = useLocation();
  const title = TITLES[pathname] ?? 'This page';

  return (
    <div>
      <PageHeader title={title} subtitle="This module is not available yet." />
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-white py-16 text-center dark:border-slate-600 dark:bg-slate-800">
        <Construction size={32} className="mb-3 text-slate-400" />
        <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{title} is coming soon</p>
        <p className="mt-1 max-w-sm text-xs text-slate-500">The dashboard, expenses, reports and company profile are ready to use.</p>
      </div>
    </div>
  );
}
