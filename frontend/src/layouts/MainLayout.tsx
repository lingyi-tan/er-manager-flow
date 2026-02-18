// src/layouts/MainLayout.tsx
import { ReactNode } from 'react';
import { Menu } from '@/components/Menu';

interface MainLayoutProps {
  children: ReactNode;
}

export const MainLayout = ({ children }: MainLayoutProps) => {
  return (
    <div className="min-h-screen flex flex-col">
      <Menu />
      <main className="flex-grow">
        {children}
      </main>
    </div>
  );
};
