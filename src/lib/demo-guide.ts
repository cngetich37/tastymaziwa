/**
 * "Try the demo": what each role can do, what it can't, and where to start.
 * Shown on the demo picker (sign-in pages) and in the demo banner, so a
 * visitor can see how the same shop looks to the owner, the seller and the
 * milkman. Keep it in step with the role rules in CLAUDE.md and the services.
 */
import type { Role } from '@/db/schema';

export interface DemoRoleGuide {
  role: Role;
  /** Who this person is in the demo shop. */
  who: string;
  /** One line for the picker. */
  summary: string;
  can: string[];
  cannot: string[];
  /** Things to try, each on a page this role can open. */
  tryThis: { label: string; href: string }[];
}

export const DEMO_GUIDES: DemoRoleGuide[] = [
  {
    role: 'owner',
    who: 'Amina, who owns the shop',
    summary: 'Sees and runs everything: prices, profit, credit, staff and reports.',
    can: [
      'Set the selling price and each supplier’s price',
      'See profit, reports and the full ledger',
      'Record payments, expenses and spoilt milk',
      'Correct mistakes and record entries on past days',
      'Manage customers, suppliers, staff and payroll',
    ],
    cannot: ['Send invites, M-Pesa prompts or WhatsApp messages: they are switched off in the demo'],
    tryThis: [
      { label: 'Sign off yesterday’s shift close (it was short)', href: '/close' },
      { label: 'See who owes you, oldest debt first', href: '/customers' },
      { label: 'Run last month’s payroll', href: '/payroll' },
      { label: 'Check this month’s profit', href: '/reports' },
    ],
  },
  {
    role: 'attendant',
    who: 'Brian, the seller at the counter',
    summary: 'Records sales, approves the milkman’s delivery and closes the shift.',
    can: [
      'Record sales for cash, M-Pesa or credit, at the owner’s price',
      'Approve or reject a delivery the milkman recorded',
      'Record deliveries from suppliers without their own login',
      'Count the cash and close the shift',
    ],
    cannot: [
      'See buying prices, delivery costs or profit',
      'Open customers, suppliers, reports or the ledger',
      'Change prices, record entries on past days or correct entries',
    ],
    tryThis: [
      { label: 'Approve Kiprono’s delivery, waiting on Today', href: '/' },
      { label: 'See today’s sales', href: '/sales' },
      { label: 'Close the shift', href: '/close' },
    ],
  },
  {
    role: 'supplier',
    who: 'Joseph Kiprono, a milkman with his own login',
    summary: 'Records the litres he delivered and sees what the shop owes him.',
    can: [
      'Record the litres delivered today',
      'See his own deliveries and whether they were approved',
      'See what the shop owes him',
    ],
    cannot: [
      'See the shop’s sales, customers or other suppliers',
      'Approve his own deliveries: the seller or owner does that',
      'Set his price: the owner agrees it',
    ],
    tryThis: [
      { label: 'Record a delivery, then switch to Seller to approve it', href: '/supply' },
      { label: 'Your account', href: '/supply/account' },
    ],
  },
];

export const demoGuideFor = (role: Role): DemoRoleGuide => DEMO_GUIDES.find((g) => g.role === role) ?? DEMO_GUIDES[0];
