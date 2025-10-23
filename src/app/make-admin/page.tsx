'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore } from '@/firebase';
import { doc } from 'firebase/firestore';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { Header } from '@/components/app/header';
import { Footer } from '@/components/app/footer';

export default function MakeAdminPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const [status, setStatus] = useState('loading'); // 'loading', 'success', 'error', 'prompt'

  useEffect(() => {
    if (isUserLoading) {
      return;
    }
    if (!user) {
      router.push('/login?redirect=/make-admin');
      return;
    }

    const makeAdmin = () => {
      const adminRoleRef = doc(firestore, 'roles_admin', user.uid);
      
      setDocumentNonBlocking(adminRoleRef, { isAdmin: true }, {})
        .then(() => {
          setStatus('success');
        })
        .catch((error) => {
          // The error is now handled globally by the FirestorePermissionError and errorEmitter.
          // No need for console.error here. We just update the local UI state.
          setStatus('error');
        });
    };

    makeAdmin();

  }, [user, isUserLoading, firestore, router]);
  
  const getStatusContent = () => {
    switch (status) {
        case 'success':
            return {
                title: "تمت الترقية بنجاح!",
                description: "لقد تم منح حسابك صلاحيات المسؤول. يمكنك الآن الانتقال إلى لوحة التحكم.",
                content: <Button asChild><Link href="/account">الانتقال إلى الحساب</Link></Button>
            };
        case 'error':
            return {
                title: "حدث خطأ",
                description: "لم نتمكن من ترقية حسابك. قواعد الأمان قد تمنع هذا الإجراء. يرجى التحقق من الصلاحيات والمحاولة مرة أخرى.",
                content: <Button onClick={() => window.location.reload()}>إعادة المحاولة</Button>
            };
        case 'loading':
        default:
             return {
                title: "جاري الترقية...",
                description: "نحن نعمل على منح حسابك صلاحيات المسؤول. يرجى الانتظار.",
                content: <p>Loading...</p>
            };
    }
  }

  const { title, description, content } = getStatusContent();

  return (
     <div className="flex flex-col min-h-screen bg-background">
        <Header user={user} loading={isUserLoading} />
        <main className="flex-grow flex items-center justify-center container mx-auto px-4 py-8 md:py-12">
            <Card className="w-full max-w-md text-center">
                <CardHeader>
                    <CardTitle>{title}</CardTitle>
                    <CardDescription>{description}</CardDescription>
                </CardHeader>
                <CardContent>
                    {content}
                </CardContent>
            </Card>
        </main>
        <Footer />
    </div>
  );
}
