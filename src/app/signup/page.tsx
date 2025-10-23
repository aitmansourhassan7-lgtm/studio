'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, initiateEmailSignUp } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Header } from '@/components/app/header';
import { Footer } from '@/components/app/footer';
import { useUser } from '@/firebase';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { doc, getDocFromServer, collection } from 'firebase/firestore';
import { useFirestore } from '@/firebase';


export default function SignUpPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const auth = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  const { user, isUserLoading } = useUser();

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const userCredential = await initiateEmailSignUp(auth, email, password);
      
      if (userCredential && userCredential.user) {
          const customerData = {
              name: name,
              email: email,
              id: userCredential.user.uid,
          };
          const userDocRef = doc(firestore, 'customers', userCredential.user.uid);
          // Create the user document
          await setDocumentNonBlocking(userDocRef, customerData, { merge: true });

          // Attempt to become an admin. This will only succeed if the security rules allow it (i.e., if it's the first user).
          // We don't need to check if it's the first user in the client anymore.
          const adminRoleRef = doc(firestore, 'roles_admin', userCredential.user.uid);
          // We don't await this, and we don't need a complex catch block. 
          // If it fails, it's because the user isn't the first one, which is the intended behavior.
          // The global error handler will catch real permission errors if they occur, but rule-based denials are expected here.
          setDocumentNonBlocking(adminRoleRef, { isAdmin: true }, {}).catch(err => {
            // We can ignore the "permission-denied" error here as it's expected for non-first users.
            if(err.code !== 'permission-denied'){
              console.error("Error setting admin role:", err);
            }
          });

          toast({
              title: 'Account Created!',
              description: "You have been successfully signed up.",
          });
          router.push('/account');
      }

    } catch (error: any) {
        console.error(error);
        
        // Let the global error handler manage Firestore permission errors
        if (error.name === 'FirebaseError' && error.code?.includes('permission-denied')) {
          setLoading(false);
          return;
        }

        toast({
            variant: 'destructive',
            title: 'Sign Up Failed',
            description: error.message || 'An unexpected error occurred.',
        });
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header user={user} loading={isUserLoading} />
      <main className="flex-grow flex items-center justify-center container mx-auto px-4 py-8 md:py-12">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-headline">Create an Account</CardTitle>
            <CardDescription>Join SocialBoost to supercharge your social media.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSignUp} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="John Doe"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Creating Account...' : 'Sign Up'}
              </Button>
            </form>
            <div className="mt-4 text-center text-sm">
              Already have an account?{' '}
              <Link href="/login" className="underline">
                Login
              </Link>
            </div>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
