'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import Link from 'next/link';
import { signIn } from 'next-auth/react';
import { demoSwitchRoleAction } from '@/app/actions';
import type { Role } from '@/db/schema';
import { demoGuideFor } from '@/lib/demo-guide';
import { ROLE_LABELS, homeFor } from '@/lib/roles';
import { cn } from '@/lib/utils';

const ROLES: { role: Role; hint: string }[] = [
  { role: 'owner', hint: 'everything' },
  { role: 'attendant', hint: 'the counter' },
  { role: 'supplier', hint: 'the milkman' },
];

/**
 * Shown on every page of a demo shop: what this is, one tap to see the shop
 * as each role (switching signs in as that role's demo login), and a guide to
 * what the current role can and can't do.
 */
export function DemoBanner({ role, hoursLeft }: { role: Role; hoursLeft: number }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const switchTo = (next: Role) =>
    startTransition(async () => {
      setError(null);
      const result = await demoSwitchRoleAction({ role: next });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      const res = await signIn('demo', { token: result.data.token, redirect: false });
      if (res?.error) {
        setError('Could not switch. Please try again.');
        return;
      }
      // A full page load, like signing out: it cancels any request still in
      // flight as the old login and drops pages the router cached for that role.
      window.location.assign(homeFor(next));
    });

  return (
    <aside
      aria-label="Demo shop"
      className="mb-5 grid gap-3 rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm print:hidden"
    >
      <p>
        <strong>Demo shop.</strong> Sample data that only you can see. Try anything; it&apos;s deleted in about{' '}
        {hoursLeft} {hoursLeft === 1 ? 'hour' : 'hours'}.
      </p>
      <div role="group" aria-label="View the shop as" className="grid grid-cols-3 gap-2">
        {ROLES.map(({ role: r, hint }) => (
          <button
            key={r}
            type="button"
            disabled={pending || r === role}
            aria-pressed={r === role}
            onClick={() => switchTo(r)}
            className={cn(
              'flex h-11 flex-col items-center justify-center rounded-md border px-1 leading-tight',
              r === role
                ? 'border-primary bg-primary text-primary-foreground'
                : 'bg-background hover:bg-accent disabled:opacity-60',
            )}
          >
            <span className="font-medium">{ROLE_LABELS[r]}</span>
            <span className={cn('text-xs', r === role ? 'opacity-90' : 'text-muted-foreground')}>{hint}</span>
          </button>
        ))}
      </div>
      {error && (
        <p role="alert" className="text-danger-strong">
          {error}
        </p>
      )}
      <RoleGuide key={role} role={role} />
      <Link href="/signup" className="justify-self-start font-medium text-primary underline-offset-2 hover:underline">
        Ready? Create your own shop →
      </Link>
    </aside>
  );
}

const seenKey = (role: Role) => `demo-guide-seen:${role}`;

/**
 * What this role can do, can't do, and what to try. Opens by itself the first
 * time the visitor is each role in this tab; after that it starts closed.
 */
function RoleGuide({ role }: { role: Role }) {
  const guide = demoGuideFor(role);
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    try {
      if (!sessionStorage.getItem(seenKey(role)) && ref.current) {
        ref.current.open = true;
        sessionStorage.setItem(seenKey(role), '1');
      }
    } catch {
      // Storage blocked: leave it closed.
    }
  }, [role]);

  return (
    <details ref={ref} className="rounded-md border bg-background">
      <summary className="flex min-h-11 cursor-pointer items-center px-3 font-medium">
        What can the {ROLE_LABELS[role].toLowerCase()} do?
      </summary>
      <div className="grid gap-3 border-t px-3 py-3">
        <p className="text-muted-foreground">You are {guide.who}.</p>
        <div className="grid gap-1">
          <h3 className="font-medium text-farm-strong">Can</h3>
          <ul className="grid list-disc gap-0.5 pl-5">
            {guide.can.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
        {guide.cannot.length > 0 && (
          <div className="grid gap-1">
            <h3 className="font-medium text-danger-strong">Can&apos;t</h3>
            <ul className="grid list-disc gap-0.5 pl-5">
              {guide.cannot.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
        )}
        <div className="grid gap-1">
          <h3 className="font-medium">Try this</h3>
          <ul className="grid gap-1">
            {guide.tryThis.map((t) => (
              <li key={t.label}>
                <Link href={t.href} className="inline-flex min-h-11 items-center text-primary underline-offset-2 hover:underline">
                  {t.label} →
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </details>
  );
}
