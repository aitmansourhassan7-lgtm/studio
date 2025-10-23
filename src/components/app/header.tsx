import { Rocket } from 'lucide-react';
import Link from 'next/link';

export function Header() {
  return (
    <header className="p-4 border-b border-border/50 sticky top-0 bg-background/80 backdrop-blur-sm z-50">
      <div className="container mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <Rocket className="w-6 h-6 text-accent" />
          <h1 className="text-xl font-bold font-headline">SocialBoost</h1>
        </Link>
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <Link href="#services" className='text-muted-foreground hover:text-foreground transition-colors'>Services</Link>
            <Link href="#ai-tool" className='text-muted-foreground hover:text-foreground transition-colors'>AI Tool</Link>
        </nav>
      </div>
    </header>
  );
}
