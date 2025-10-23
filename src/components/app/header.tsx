'use client';

import { Rocket, LogIn, UserPlus, LayoutDashboard, LogOut } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { User } from 'firebase/auth';
import { useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';

interface HeaderProps {
  user: User | null;
  loading: boolean;
}

export function Header({ user, loading }: HeaderProps) {
  const auth = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut(auth);
    router.push('/');
  };

  return (
    <header className="p-4 border-b border-border/50 sticky top-0 bg-background/80 backdrop-blur-sm z-50">
      <div className="container mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <Rocket className="w-6 h-6 text-accent" />
          <h1 className="text-xl font-bold font-headline">SocialBoost</h1>
        </Link>
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <Link href="/#services" className='text-muted-foreground hover:text-foreground transition-colors'>Services</Link>
            <Link href="/#ai-tool" className='text-muted-foreground hover:text-foreground transition-colors'>AI Tool</Link>
        </nav>
        <div className="flex items-center gap-2">
          {loading ? (
            <Skeleton className="h-9 w-24" />
          ) : user ? (
            <>
              <Button asChild>
                <Link href="/account">
                  <LayoutDashboard className="mr-2 h-4 w-4" />
                  Dashboard
                </Link>
              </Button>
              <Button onClick={handleSignOut} variant="ghost">
                <LogOut className="mr-2 h-4 w-4" />
                Sign Out
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost">
                <Link href="/login">
                  <LogIn className="mr-2 h-4 w-4" />
                  Login
                </Link>
              </Button>
              <Button asChild>
                <Link href="/signup">
                  <UserPlus className="mr-2 h-4 w-4" />
                  Sign Up
                </Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
