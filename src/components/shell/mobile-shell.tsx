'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Plus } from 'lucide-react';
import { Logo } from '@/components/logo';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { Avatar, SidebarBody, type ShellUser } from './app-sidebar';
import { DELIVERIES, SALES, TODAY, isActive, type NavItem } from './nav-items';
import { RecordDialog } from './record-dialog';

/** Slim top bar on phones: which shop you're in, and your account. */
export function MobileHeader({ user, shopName }: { user: ShellUser; shopName: string }) {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 bg-header px-4 text-header-foreground md:hidden print:hidden">
      <Link href="/" className="flex min-w-0 items-center gap-2 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-header-foreground">
        <Logo />
        <span className="truncate text-lg font-bold tracking-tight">{shopName}</span>
      </Link>
      <Link href="/account" aria-label="Your account" className="ml-auto flex size-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-header-foreground"
      >
        <Avatar name={user.name} className="size-8 bg-primary-soft text-xs text-primary-hover" />
      </Link>
    </header>
  );
}

const tabClass = (active: boolean) =>
  cn(
    'flex h-16 w-full flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
    active ? 'text-primary' : 'text-muted-foreground hover:text-primary-hover',
  );

function Tab({ item, pathname }: { item: NavItem; pathname: string }) {
  const active = isActive(pathname, item.href);
  return (
    <li>
      <Link href={item.href} aria-current={active ? 'page' : undefined} className={tabClass(active)}>
        <span className={cn('rounded-full px-4 py-1 transition-colors', active && 'bg-primary-soft')}>
          <item.icon className="size-5" aria-hidden />
        </span>
        {item.label}
      </Link>
    </li>
  );
}

/**
 * Thumb-reach tab bar on phones: the counter pages, a raised Record button
 * in the middle, and Menu, which slides out the full sidebar.
 */
export function MobileTabBar({ user, shopName }: { user: ShellUser; shopName: string }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav
      aria-label="Quick"
      className="fixed inset-x-0 bottom-0 z-30 border-t bg-card pb-[env(safe-area-inset-bottom)] md:hidden print:hidden"
    >
      <ul className="grid grid-cols-5 items-end">
        <Tab item={TODAY} pathname={pathname} />
        <Tab item={SALES} pathname={pathname} />
        <li className="flex justify-center">
          <RecordDialog
            trigger={
              <button
                type="button"
                className="group flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold text-foreground focus-visible:outline-none"
              >
                <span className="-mt-6 flex size-12 items-center justify-center rounded-full bg-cta text-cta-foreground shadow-sm ring-4 ring-background transition-colors group-hover:bg-cta-hover group-active:bg-cta-hover group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-ring">
                  <Plus className="size-6" aria-hidden />
                </span>
                Record
              </button>
            }
          />
        </li>
        <Tab item={DELIVERIES} pathname={pathname} />
        <li>
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <button type="button" className={tabClass(false)}>
                <span className="px-4 py-1">
                  <Menu className="size-5" aria-hidden />
                </span>
                Menu
              </button>
            </SheetTrigger>
            <SheetContent side="left" aria-describedby={undefined} className="w-72 p-0 pb-[env(safe-area-inset-bottom)]">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <SidebarBody
                user={user}
                shopName={shopName}
                showRecord={false}
                onNavigate={() => setMenuOpen(false)}
              />
            </SheetContent>
          </Sheet>
        </li>
      </ul>
    </nav>
  );
}
