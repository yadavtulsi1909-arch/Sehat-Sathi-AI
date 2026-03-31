import React from 'react';
import { Link, useLocation } from 'wouter';
import { useLanguage, LANGUAGE_NAMES, Language } from '@/lib/language';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Heart, Home, Activity, Pill, LayoutDashboard, History, Menu, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { VoiceWidget } from './voice-widget';

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { language, setLanguage } = useLanguage();

  const navLinks = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/symptoms', label: 'Symptoms', icon: Activity },
    { href: '/medicine', label: 'Medicine', icon: Pill },
    { href: '/report', label: 'Report', icon: FileText },
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/history', label: 'History', icon: History },
  ];

  const NavItems = () => (
    <>
      {navLinks.map((link) => {
        const isActive = location === link.href;
        return (
          <Link key={link.href} href={link.href}>
            <div className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors cursor-pointer ${isActive ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}>
              <link.icon className="h-5 w-5" />
              <span>{link.label}</span>
            </div>
          </Link>
        );
      })}
    </>
  );

  return (
    <div className="min-h-screen flex flex-col bg-background selection:bg-primary/20 selection:text-primary">
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 flex flex-col gap-6 pt-10">
                <div className="flex items-center gap-2 px-2 text-primary font-bold text-xl">
                  <Heart className="h-6 w-6 fill-primary" />
                  Sehat Saathi
                </div>
                <nav className="flex flex-col gap-2">
                  <NavItems />
                </nav>
              </SheetContent>
            </Sheet>

            <Link href="/">
              <div className="flex items-center gap-2 cursor-pointer">
                <Heart className="h-7 w-7 text-primary fill-primary" />
                <span className="text-xl font-bold text-primary hidden sm:inline-block">Sehat Saathi</span>
              </div>
            </Link>
          </div>

          <nav className="hidden md:flex items-center gap-2 lg:gap-4">
            {navLinks.map((link) => {
              const isActive = location === link.href;
              return (
                <Link key={link.href} href={link.href}>
                  <div className={`text-sm font-medium transition-colors cursor-pointer px-3 py-2 rounded-md ${isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}>
                    {link.label}
                  </div>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center">
            <Select value={language} onValueChange={(val) => setLanguage(val as Language)}>
              <SelectTrigger className="w-[140px] h-9 border-muted-foreground/20 bg-background hover:bg-muted/50 transition-colors">
                <SelectValue placeholder="Language" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(LANGUAGE_NAMES).map(([code, name]) => (
                  <SelectItem key={code} value={code} className="cursor-pointer">{name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </header>
      <main className="flex-1 container mx-auto px-4 py-8 max-w-5xl">
        {children}
      </main>
      <footer className="py-6 border-t mt-auto">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          Built with care for your health. Sehat Saathi is not a substitute for professional medical advice.
        </div>
      </footer>
      <VoiceWidget />
    </div>
  );
}
