import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  Building2,
  CreditCard,
  FileMinus,
  FilePlus,
  FileText,
  LayoutDashboard,
  LucideIcon,
  Package,
  Receipt,
  Settings,
  ShoppingCart,
  Truck,
  Users,
  Wallet,
  Wifi,
} from 'lucide-react';
import { useUi } from '@/store/ui';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

export const NAV_GROUPS: { heading?: string; items: NavItem[] }[] = [
  { items: [{ to: '/', label: 'Dashboard', icon: LayoutDashboard }] },
  {
    heading: 'Business',
    items: [
      { to: '/quotations', label: 'Quotations', icon: FileText },
      { to: '/invoices', label: 'Invoices', icon: Receipt },
      { to: '/proforma-invoices', label: 'Proforma Invoices', icon: FilePlus },
      { to: '/purchase-orders', label: 'Purchase Orders', icon: ShoppingCart },
      { to: '/delivery-note', label: 'Delivery Notes', icon: Truck },
      { to: '/payment-receipt', label: 'Payment Receipts', icon: CreditCard },
      { to: '/credit-notes', label: 'Credit Notes', icon: FileMinus },
      { to: '/debit-notes', label: 'Debit Notes', icon: FilePlus },
    ],
  },
  {
    heading: 'Masters',
    items: [
      { to: '/customers', label: 'Customers', icon: Users },
      { to: '/suppliers', label: 'Suppliers', icon: Users },
      { to: '/products', label: 'Products & Services', icon: Package },
      { to: '/expenses', label: 'Expenses', icon: Wallet },
    ],
  },
  {
    heading: 'Insights',
    items: [{ to: '/reports', label: 'Reports & Analytics', icon: BarChart3 }],
  },
  {
    heading: 'System',
    items: [
      { to: '/company', label: 'Company Profile', icon: Building2 },
      { to: '/settings', label: 'Settings', icon: Settings },
    ],
  },
];

export default function Sidebar() {
  const open = useUi((s) => s.sidebarOpen);

  return (
    <aside
      className={`no-print flex shrink-0 flex-col border-r border-slate-200 bg-white transition-all dark:border-slate-700 dark:bg-slate-800 ${
        open ? 'w-60' : 'w-0 overflow-hidden'
      }`}
    >
      <div className="flex items-center gap-2 px-4 py-5 text-lg font-semibold text-slate-900 dark:text-white">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-sm font-bold text-white">Q</span>
        QuoteBill
      </div>

      <nav className="flex-1 space-y-4 overflow-y-auto px-2 pb-4">
        {NAV_GROUPS.map((group, index) => (
          <div key={group.heading ?? `group-${index}`}>
            {group.heading && (
              <p className="mb-1 px-3 pt-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">{group.heading}</p>
            )}
            <div className="space-y-0.5">
              {group.items.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-md px-3 py-2 text-[13px] font-medium transition-colors ${
                      isActive
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white'
                    }`
                  }
                >
                  <Icon size={16} className="shrink-0" />
                  <span className="truncate">{label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="flex items-center gap-2 border-t border-slate-100 px-4 py-3 text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
        <Wifi size={14} className="text-emerald-500" />
        <span>Online - Synced</span>
      </div>
    </aside>
  );
}
