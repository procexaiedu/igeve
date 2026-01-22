'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  ShoppingCart,
  FileCheck,
  CreditCard,
  ChevronRight,
  Building2,
  Search,
  FileText,
  Scale,
} from 'lucide-react';

const navigationItems = [
  {
    name: 'Início',
    href: '/',
    icon: Home,
    description: 'Dashboard principal',
  },
  {
    name: 'Classificador',
    href: '/compras',
    icon: ShoppingCart,
    description: 'Classificar compras',
  },
  {
    name: 'Inteligência de Mercado',
    href: '/inteligencia-mercado',
    icon: Search,
    description: 'Benchmark e fornecedores',
  },
  {
    name: 'Leitor de Orçamentos',
    href: '/quote-parser',
    icon: FileText,
    description: 'Extrair dados de PDFs',
  },
  {
    name: 'Comparador',
    href: '/comparador-cotacoes',
    icon: Scale,
    description: 'Mapa de cotações',
  },
  {
    name: 'Validador CNDs',
    href: '/cnds',
    icon: FileCheck,
    description: 'Validar certidões',
  },
  {
    name: 'Pagamento',
    href: '/pagamento',
    icon: CreditCard,
    description: 'Liberar pagamentos',
  },
];

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className = '' }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={`
        fixed left-0 top-0 z-40
        w-64 h-screen
        bg-slate-900 text-white
        flex flex-col
        ${className}
      `}
    >
      {/* Logo */}
      <div className="p-6 border-b border-slate-800">
        <Link href="/" className="flex items-center gap-3">
          <div className="p-2 bg-blue-600 rounded-lg">
            <Building2 size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">IGEVE</h1>
            <p className="text-xs text-slate-400">Portal de Compras</p>
          </div>
        </Link>
      </div>

      {/* Navegação */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`
                flex items-center gap-3 px-4 py-3 rounded-lg
                transition-all duration-150 group
                ${isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }
              `}
            >
              <Icon
                size={20}
                className={`flex-shrink-0 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'
                  }`}
              />
              <div className="flex-1 min-w-0">
                <span className="font-medium">{item.name}</span>
                <p
                  className={`text-xs truncate ${isActive ? 'text-blue-200' : 'text-slate-500 group-hover:text-slate-400'
                    }`}
                >
                  {item.description}
                </p>
              </div>
              {isActive && (
                <ChevronRight size={16} className="flex-shrink-0 text-blue-200" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-slate-800">
        <div className="p-4 bg-slate-800 rounded-lg">
          <p className="text-xs text-slate-400 mb-1">Salário Mínimo Base</p>
          <p className="text-lg font-bold text-white">R$ 1.518,00</p>
          <p className="text-xs text-slate-500 mt-1">Referência 2026</p>
        </div>
      </div>
    </aside>
  );
}

// Sidebar Mobile (com overlay)
interface MobileSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MobileSidebar({ isOpen, onClose }: MobileSidebarProps) {
  const pathname = usePathname();

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        onClick={onClose}
      />

      {/* Sidebar */}
      <aside
        className={`
          fixed left-0 top-0 z-50
          w-72 h-screen
          bg-slate-900 text-white
          flex flex-col
          transform transition-transform duration-300 ease-in-out
          lg:hidden
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* Logo */}
        <div className="p-6 border-b border-slate-800">
          <Link href="/" className="flex items-center gap-3" onClick={onClose}>
            <div className="p-2 bg-blue-600 rounded-lg">
              <Building2 size={24} className="text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">IGEVE</h1>
              <p className="text-xs text-slate-400">Portal de Compras</p>
            </div>
          </Link>
        </div>

        {/* Navegação */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`
                  flex items-center gap-3 px-4 py-3 rounded-lg
                  transition-all duration-150 group
                  ${isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }
                `}
              >
                <Icon
                  size={20}
                  className={`flex-shrink-0 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'
                    }`}
                />
                <div className="flex-1 min-w-0">
                  <span className="font-medium">{item.name}</span>
                  <p
                    className={`text-xs truncate ${isActive ? 'text-blue-200' : 'text-slate-500 group-hover:text-slate-400'
                      }`}
                  >
                    {item.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800">
          <div className="p-4 bg-slate-800 rounded-lg">
            <p className="text-xs text-slate-400 mb-1">Salário Mínimo Base</p>
            <p className="text-lg font-bold text-white">R$ 1.518,00</p>
            <p className="text-xs text-slate-500 mt-1">Referência 2026</p>
          </div>
        </div>
      </aside>
    </>
  );
}
