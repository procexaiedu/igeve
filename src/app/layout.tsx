'use client';

import { useState } from 'react';
import { Sidebar, MobileSidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import './globals.css';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <html lang="pt-BR">
      <head>
        <title>Portal de Compras | IGEVE</title>
        <meta name="description" content="Portal de Compras do Instituto de Gestão e Valorização da Educação" />
      </head>
      <body className="min-h-screen bg-slate-50">
        {/* Sidebar Desktop */}
        <Sidebar className="hidden lg:flex" />

        {/* Sidebar Mobile */}
        <MobileSidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        {/* Conteúdo Principal */}
        <div className="lg:pl-64">
          {/* Header */}
          <Header onMenuClick={() => setSidebarOpen(true)} />

          {/* Main Content */}
          <main className="min-h-[calc(100vh-64px)]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              {children}
            </div>
          </main>

          {/* Footer */}
          <footer className="border-t border-slate-200 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-sm text-slate-500">
                  © 2026 IGEVE - Instituto de Gestão e Valorização da Educação
                </p>
                <p className="text-sm text-slate-400">
                  Portal de Compras v1.0
                </p>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
