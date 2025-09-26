'use client';

import Link from 'next/link';
import { Button } from './ui/button';
import { AISpeakLogo } from './icons';
import { useSession } from './session-provider';

export default function AppHeader() {
  const { user, loading } = useSession();

  return (
    <header className="absolute top-0 z-20 w-full">
      <div className="container mx-auto flex h-20 items-center justify-between px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2">
          <AISpeakLogo className="h-8 w-8 text-white" />
          <span className="text-xl font-bold text-white">AISpeak</span>
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          <Link href="/#features" className="text-sm font-medium text-primary-foreground/80 transition-colors hover:text-primary-foreground">
            Features
          </Link>
          <Link href="#" className="text-sm font-medium text-primary-foreground/80 transition-colors hover:text-primary-foreground">
            Pricing
          </Link>
          <Link href="#" className="text-sm font-medium text-primary-foreground/80 transition-colors hover:text-primary-foreground">
            Contact
          </Link>
        </nav>
        {loading ? null : user ? (
          <Button asChild variant="secondary" className="bg-white/10 text-white backdrop-blur-sm hover:bg-white/20">
            <Link href="/dashboard">Go to Dashboard</Link>
          </Button>
        ) : (
          <Button asChild variant="secondary" className="bg-white/10 text-white backdrop-blur-sm hover:bg-white/20">
            <Link href="/login">Login</Link>
          </Button>
        )}
      </div>
    </header>
  );
}
