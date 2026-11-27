import { createBrowserRouter } from 'react-router-dom';
import DashboardLayout from '@/layouts/DashboardLayout';
import DashboardPage from '@/pages/DashboardPage';
import CompanyProfilePage from '@/pages/CompanyProfilePage';
import DeliveryNotePage from '@/pages/DeliveryNotePage' ;
import PaymentReceiptPage from '@/pages/PaymentReceiptPage';

// Module routes (customers, quotations, ...) are registered here as each phase lands.
export const router = createBrowserRouter([
  {
    path: '/',
    element: <DashboardLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'company', element: <CompanyProfilePage /> },
      { path: 'delivery-note' , element: <DeliveryNotePage />},
      { path: 'payment-receipt', element:<PaymentReceiptPage />},
    ],
  },
]);

