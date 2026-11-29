import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  FileMinus,
  FilePlus,
  FileText,
  Globe2,
  Menu,
  Moon,
  Plus,
  Receipt,
  Search,
  Sun,
  Wallet,
} from 'lucide-react';
import { useUi } from '@/store/ui';

const CREATE_ITEMS = [
  { label: 'Quotation', to: '/quotations', icon: FileText },
  { label: 'Invoice', to: '/invoices', icon: Receipt },
  { label: 'Proforma Invoice', to: '/proforma-invoices', icon: FilePlus },
  { label: 'Credit Note', to: '/credit-notes', icon: FileMinus },
  { label: 'Expense', to: '/expenses', icon: Wallet },
];

export default function Navbar() {
  const { toggleSidebar, theme, setTheme } = useUi();
  const [createOpen, setCreateOpen] = useState(false);
  const [query, setQuery] = useState('');
  const menuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'e') {
        event.preventDefault();
        searchRef.current?.focus();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setCreateOpen(false);
    }
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, []);

  return (
    <header className="no-print z-20 flex h-14 shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-3 dark:border-slate-700 dark:bg-slate-800 md:px-5">
      <button aria-label="Toggle sidebar" onClick={toggleSidebar} className="rounded p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700">
        <Menu size={20} />
      </button>

      <div className="relative w-full max-w-xs">
        <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          ref={searchRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && setQuery('')}
          placeholder="Search everything"
          aria-label="Search everything"
          className="h-9 w-full rounded-md border border-slate-200 bg-slate-50 pl-9 pr-14 text-sm outline-none placeholder:text-slate-400 focus:border-blue-500 focus:bg-white dark:border-slate-600 dark:bg-slate-700 dark:focus:bg-slate-700"
        />
        <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] text-slate-400 dark:border-slate-600 dark:bg-slate-700">
          ctrl e
        </span>
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        <button className="hidden items-center gap-1 rounded px-2 py-1.5 text-sm text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700 sm:flex">
          <Globe2 size={16} /> ENG
        </button>
        <button
          aria-label="Toggle theme"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="rounded p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setCreateOpen((v) => !v)}
            aria-expanded={createOpen}
            className="flex h-9 items-center gap-1.5 rounded-md bg-blue-600 px-3 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
          >
            <Plus size={16} /> Create <ChevronDown size={14} />
          </button>
          {createOpen && (
            <div className="absolute right-0 top-11 w-52 overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-lg dark:border-slate-700 dark:bg-slate-800">
              {CREATE_ITEMS.map(({ label, to, icon: Icon }) => (
                <button
                  key={label}
                  onClick={() => {
                    setCreateOpen(false);
                    navigate(to, { state: to === '/expenses' ? { openExpenseModal: true } : undefined });
                  }}
                  className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <Icon size={15} className="text-blue-600 dark:text-blue-400" /> {label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
