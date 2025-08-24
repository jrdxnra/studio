
'use client';

import { usePathname } from 'next/navigation';
import { Header } from '@/components/common/Header';
import { Footer } from '@/components/common/Footer';
import { AuthProvider } from '@/hooks/use-auth';

export default function AppProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAdminPage = pathname.startsWith('/admin');

  return (
    <AuthProvider>
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className={!isAdminPage ? "flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8" : "flex-grow"}>
          {children}
        </main>
        <Footer />
      </div>
    </AuthProvider>
  );
}
