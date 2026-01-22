'use client';

import { usePathname } from 'next/navigation';
import { Menu, ChevronRight } from 'lucide-react';
import Link from 'next/link';

const pageNames: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'Dashboard',
    description: 'Visão geral do portal de compras',
  },
  '/compras': {
    title: 'Classificador de Compras',
    description: 'Analise e classifique solicitações de compra',
  },
  '/cnds': {
    title: 'Validador de CNDs',
    description: 'Verifique a regularidade fiscal dos fornecedores',
  },
  '/pagamento': {
    title: 'Liberação de Pagamento',
    description: 'Valide documentos e libere pagamentos',
  },
};

interface HeaderProps {
  onMenuClick?: () => void;
  className?: string;
}

export function Header({ onMenuClick, className = '' }: HeaderProps) {
  const pathname = usePathname();
  const pageInfo = pageNames[pathname] || pageNames['/'];

  // Gerar breadcrumb
  const breadcrumbs = generateBreadcrumbs(pathname);

  return (
    <header
      className={`
        sticky top-0 z-30
        bg-white border-b border-slate-200
        ${className}
      `}
    >
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Lado esquerdo - Menu mobile + Breadcrumb */}
          <div className="flex items-center gap-4">
            {/* Botão menu mobile */}
            <button
              onClick={onMenuClick}
              className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
              aria-label="Abrir menu"
            >
              <Menu size={24} />
            </button>

            {/* Breadcrumb */}
            <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-2">
              {breadcrumbs.map((crumb, index) => (
                <div key={crumb.href} className="flex items-center gap-2">
                  {index > 0 && (
                    <ChevronRight size={16} className="text-slate-300" />
                  )}
                  {crumb.current ? (
                    <span className="text-sm font-medium text-slate-900">
                      {crumb.name}
                    </span>
                  ) : (
                    <Link
                      href={crumb.href}
                      className="text-sm text-slate-500 hover:text-slate-700 transition-colors"
                    >
                      {crumb.name}
                    </Link>
                  )}
                </div>
              ))}
            </nav>

            {/* Título mobile */}
            <h1 className="sm:hidden text-lg font-semibold text-slate-900">
              {pageInfo.title}
            </h1>
          </div>

          {/* Lado direito - Status ou ações */}
          <div className="flex items-center gap-3">
            <div className="hidden md:block text-right">
              <p className="text-sm font-medium text-slate-900">{pageInfo.title}</p>
              <p className="text-xs text-slate-500">{pageInfo.description}</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

// Helper para gerar breadcrumbs
function generateBreadcrumbs(pathname: string) {
  const paths = pathname.split('/').filter(Boolean);
  
  const breadcrumbs = [
    { name: 'Início', href: '/', current: pathname === '/' },
  ];

  let currentPath = '';
  paths.forEach((path, index) => {
    currentPath += `/${path}`;
    const pageInfo = pageNames[currentPath];
    const isLast = index === paths.length - 1;

    if (pageInfo) {
      breadcrumbs.push({
        name: pageInfo.title,
        href: currentPath,
        current: isLast,
      });
    }
  });

  return breadcrumbs;
}

// Header simplificado para páginas específicas
interface PageHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function PageHeader({ title, description, action, className = '' }: PageHeaderProps) {
  return (
    <div className={`mb-8 ${className}`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            {title}
          </h1>
          {description && (
            <p className="mt-2 text-slate-600">
              {description}
            </p>
          )}
        </div>
        {action && <div className="flex-shrink-0">{action}</div>}
      </div>
    </div>
  );
}
