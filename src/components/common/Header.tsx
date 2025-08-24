
'use client';

import Link from 'next/link';
import { CodeXml, LogIn, LogOut, Search } from 'lucide-react';
import { usePathname, useSearchParams } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Input } from '../ui/input';
import { Suspense } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { auth } from '@/lib/firebase';
import { Button } from '../ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';

function HeaderSearch() {
  const searchParams = useSearchParams();

  return (
    <form action="/" method="GET" className="relative w-full max-w-md">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
      <Input
        type="search"
        name="q"
        placeholder="Search projects..."
        className="pl-10"
        defaultValue={searchParams.get('q') || ''}
        aria-label="Search projects"
      />
    </form>
  );
}

function UserNav() {
  const { user } = useAuth();
  const handleSignOut = () => {
    auth.signOut();
  };

  if (!user) {
    return (
      <Button asChild variant="outline">
        <Link href="/login">
          <LogIn />
          Login
        </Link>
      </Button>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-8 w-8">
            <AvatarImage src={user.photoURL ?? ''} alt={user.displayName ?? 'User'} />
            <AvatarFallback>{user.displayName?.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{user.displayName}</p>
            <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleSignOut}>
          <LogOut className="mr-2 h-4 w-4" />
          <span>Log out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function Header() {
  const pathname = usePathname();
  const { user } = useAuth();
  const isAdminPage = pathname.startsWith('/admin');

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About' },
  ];

  return (
    <header className="bg-card border-b sticky top-0 z-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-4">
            <Link href="/" className="flex items-center space-x-2 text-foreground hover:text-primary transition-colors">
              <CodeXml className="h-7 w-7 text-accent" />
              <span className="text-xl font-bold font-headline">DeVibes</span>
            </Link>
          </div>

          {!isAdminPage && (
            <div className="hidden md:flex flex-1 justify-center px-8 lg:px-16">
               <Suspense fallback={<div className="relative w-full max-w-md h-10 bg-muted rounded-md" />}>
                <HeaderSearch />
              </Suspense>
            </div>
          )}

          <nav className="flex items-center space-x-2 sm:space-x-4">
            {navLinks.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  'text-sm font-medium px-3 py-2 rounded-md transition-colors hover:text-primary hover:bg-accent/20',
                  pathname === href ? 'text-primary bg-accent/10' : 'text-muted-foreground'
                )}
              >
                {label}
              </Link>
            ))}
            {user && (
               <Link
                href="/admin/dashboard"
                className={cn(
                  'text-sm font-medium px-3 py-2 rounded-md transition-colors hover:text-primary hover:bg-accent/20',
                  pathname.startsWith('/admin') ? 'text-primary bg-accent/10' : 'text-muted-foreground'
                )}
              >
                Admin
              </Link>
            )}
            <UserNav />
          </nav>
        </div>
      </div>
    </header>
  );
}
