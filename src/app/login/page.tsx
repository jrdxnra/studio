
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { signInWithRedirect, getRedirectResult, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(true); // Start loading to check for redirect
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useAuth();

  useEffect(() => {
    // This effect runs on page load to check if we are coming back from a Google redirect.
    const checkRedirect = async () => {
      try {
        const result = await getRedirectResult(auth);
        if (result) {
          // User successfully signed in.
          toast({ title: 'Success', description: 'Logged in successfully!' });
          router.push('/admin/dashboard');
        } else {
          // No redirect result, so we are not coming back from a login.
          // If the user is already logged in, redirect them away.
          if (user) {
            router.push('/admin/dashboard');
          } else {
             setIsLoading(false); // Only stop loading if there's no user and no redirect.
          }
        }
      } catch (error: any) {
        console.error('Login redirect failed:', error);
        toast({
          variant: 'destructive',
          title: 'Login Failed',
          description: error.message || 'Could not process sign-in. Please try again.',
        });
        setIsLoading(false);
      }
    };

    checkRedirect();
  }, [router, toast, user]);


  const handleGoogleLogin = async () => {
    setIsLoading(true);
    const provider = new GoogleAuthProvider();
    // This initiates the redirect to Google's sign-in page.
    await signInWithRedirect(auth, provider);
  };

  if (isLoading) {
      return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-secondary">
      <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle className="text-2xl font-headline">Admin Login</CardTitle>
            <CardDescription>Sign in to access the dashboard.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
             <Button variant="outline" className="w-full" onClick={handleGoogleLogin} disabled={isLoading}>
                {isLoading ? (
                    <Loader2 className="animate-spin" />
                ) : (
                    <>
                        <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512">
                            <path fill="currentColor" d="M488 261.8C488 403.3 381.5 512 244 512S0 403.3 0 261.8C0 120.2 108.5 8 244 8S488 120.2 488 261.8zM88 261.8c0 106.1 76.5 192.3 171.7 192.3s171.7-86.2 171.7-192.3S337.8 69.5 244 69.5 88 155.7 88 261.8zM215.7 369.2l19.2-19.2c-5-4.5-9.8-9.3-14-14.3l-20.2 20.2c-1.3 1.3-3.1 2-4.9 2-1.9 0-3.6-0.7-4.9-2l-18.3-18.3c-1.3-1.3-2-3.1-2-4.9s0.7-3.6 2-4.9l49.5-49.5c1.3-1.3 3.1-2 4.9-2s3.6 0.7 4.9 2l18.3 18.3c1.3 1.3 2 3.1 2 4.9s-0.7 3.6-2 4.9l-20.2 20.2c4.2 4.2 8.3 8.3 12.5 12.5l19.2-19.2c1.3-1.3 3.1-2 4.9-2s3.6 0.7 4.9 2l49.5 49.5c1.3 1.3 2 3.1 2 4.9s-0.7 3.6-2 4.9l-18.3 18.3c-1.3 1.3-3.1 2-4.9 2s-3.6-0.7-4.9-2l-19.2-19.2c-4.5 5-9.3 9.8-14.3 14l20.2 20.2c1.3 1.3 2 3.1 2 4.9s-0.7 3.6-2 4.9l-49.5 49.5c-1.3 1.3-3.1 2-4.9 2s-3.6-0.7-4.9-2l-18.3-18.3c-1.3-1.3-2-3.1-2-4.9s0.7-3.6 2-4.9l19.2-19.2c-5.8-5.8-11.3-11.3-16.5-16.5l-20.2 20.2c-1.3 1.3-3.1 2-4.9 2s-3.6-0.7-4.9-2l-18.3-18.3c-1.3-1.3-2-3.1-2-4.9s0.7-3.6 2-4.9l49.5-49.5c1.3-1.3 3.1-2 4.9-2s3.6 0.7 4.9 2l18.3 18.3c1.3 1.3 2 3.1 2 4.9s-0.7 3.6-2 4.9l-20.2 20.2c5.2 5.2 10.4 10.4 15.6 15.6z"></path>
                        </svg>
                        Sign in with Google
                    </>
                )}
             </Button>
          </CardContent>
          <CardFooter>
          </CardFooter>
      </Card>
    </div>
  );
}
