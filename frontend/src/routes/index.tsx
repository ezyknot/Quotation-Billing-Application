import { createBrowserRouter } from 'react-router-dom';
import DashboardLayout from '@/layouts/DashboardLayout';
import DashboardPage from '@/pages/DashboardPage';
import CompanyProfilePage from '@/pages/CompanyProfilePage';
import ExpensesPage from '@/pages/ExpensesPage';
import ReportsPage from '@/pages/ReportsPage';
import ComingSoonPage from '@/pages/ComingSoonPage';
import DeliveryNotePage from '@/pages/DeliveryNotePage';
import PaymentReceiptPage from '@/pages/PaymentReceiptPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <DashboardLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'expenses', element: <ExpensesPage /> },
      { path: 'reports', element: <ReportsPage /> },
      { path: 'reports-analytics', element: <ReportsPage /> },
      { path: 'company', element: <CompanyProfilePage /> },
      { path: 'quotations', element: <ComingSoonPage /> },
      { path: 'invoices', element: <ComingSoonPage /> },
      { path: 'proforma-invoices', element: <ComingSoonPage /> },
      { path: 'purchase-orders', element: <ComingSoonPage /> },
      { path: 'delivery-note', element: <DeliveryNotePage /> },
      { path: 'delivery-notes', element: <DeliveryNotePage /> },
      { path: 'payment-receipt', element: <PaymentReceiptPage /> },
      { path: 'payment-receipts', element: <PaymentReceiptPage /> },
      { path: 'credit-notes', element: <ComingSoonPage /> },
      { path: 'debit-notes', element: <ComingSoonPage /> },
      { path: 'customers', element: <ComingSoonPage /> },
      { path: 'suppliers', element: <ComingSoonPage /> },
      { path: 'products', element: <ComingSoonPage /> },
      { path: 'settings', element: <ComingSoonPage /> },
    ],
  },
]);
