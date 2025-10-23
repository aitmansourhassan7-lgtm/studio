'use client';

import { Header } from '@/components/app/header';
import { Footer } from '@/components/app/footer';
import { useUser } from '@/firebase';


export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isUserLoading } = useUser();
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header user={user} loading={isUserLoading} />
      <main className="flex-grow container mx-auto px-4 py-8 md:py-12">
        {children}
      </main>
      <Footer />
    </div>
  );
}
