'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { signIn } from 'next-auth/react';
import { Milk, Store, UserRound, type LucideIcon } from 'lucide-react';
import { startDemoAction } from '@/app/auth-actions';
import type { Role } from '@/db/schema';
import { DEMO_GUIDES } from '@/lib/demo-guide';
import { ROLE_LABELS, homeFor } from '@/lib/roles';

const ICONS: Record<Role, LucideIcon> = { owner: Store, attendant: UserRound, supplier: Milk };

/**
 * One tap into a private sample shop: no email, no password. The visitor
 * picks whose eyes to see it through; the banner inside switches later.
 */
export function TryDemo() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [starting, setStarting] = useState<Role | null>(null);
  const [error, setError] = useState<string | null>(null);

  const start = (role: Role) =>
    startTransition(async () => {
      setError(null);
      setStarting(role);
      const result = await startDemoAction({ role });
      if (!result.ok) {
        setError(result.error);
        setStarting(null);
        return;
      }
      const res = await signIn('demo', { token: result.data.token, redirect: false });
      if (res?.error) {
        setError('The demo could not start. Please try again.');
        setStarting(null);
        return;
      }
      router.push(homeFor(role));
      router.refresh();
    });

  return (
    <section aria-labelledby="try-demo" className="grid gap-3 rounded-lg border border-dashed p-4">
      <div className="grid gap-1">
        <h2 id="try-demo" className="text-sm font-semibold">
          Just looking? Try the demo shop
        </h2>
        <p className="text-sm text-muted-foreground">
          A sample milk shop with six weeks of sales, credit, deliveries and staff. Pick who you want to be; you can
          switch any time. It&apos;s yours alone and is deleted after a day.
        </p>
      </div>
      {error && (
        <p role="alert" className="text-sm text-danger-strong">
          {error}
        </p>
      )}
      <div role="group" aria-label="Try the demo as" className="grid gap-2">
        {DEMO_GUIDES.map(({ role, summary }) => {
          const Icon = ICONS[role];
          return (
            <button
              key={role}
              type="button"
              onClick={() => start(role)}
              disabled={pending}
              aria-label={`Try the demo as ${ROLE_LABELS[role]}`}
              className="flex min-h-11 items-start gap-3 rounded-md border bg-background p-3 text-left hover:bg-accent disabled:opacity-60"
            >
              <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />
              <span className="grid gap-0.5">
                <span className="text-sm font-medium">
                  {starting === role ? 'Setting up your demo shop…' : `Try as ${ROLE_LABELS[role]}`}
                </span>
                <span className="text-xs text-muted-foreground">{summary}</span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
