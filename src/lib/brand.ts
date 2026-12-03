/**
 * The TastyMaziwa mark: a milk churn (the aluminium can a milkman carries)
 * with a wave of milk across it and a butter-yellow lid knob, on a dairy-blue
 * tile. Shared by the Logo component and scripts/make-icons.mts, so the app
 * and the home-screen icon never drift apart.
 *
 * Hex values for places that can't read CSS variables (manifest, icons,
 * emails, browser theme colour). Copies of the tokens in globals.css: keep
 * them in step.
 */
export const BRAND = {
  /** --primary (light): header, links, the logo tile. */
  blue: '#1E6FB8',
  /** --surface: the churn's milk white. */
  milk: '#FFFFFF',
  /** --cta: the lid knob, and the main action button. */
  butter: '#F5C451',
  /** --bg (light): page background. */
  canvas: '#F7FAFD',
  /** --bg (dark). */
  night: '#0E1621',
  /** --text (light): headings and body. */
  ink: '#1B2B3A',
  /** --text-muted (light): captions. */
  muted: '#5B6B7A',
  /** --border (light): card borders and dividers. */
  border: '#E3EAF2',
} as const;

export type LogoFill = 'milk' | 'blue' | 'butter';

/** The churn on a 32×32 grid; the tile behind it is the full square. */
export const LOGO_SHAPES: ReadonlyArray<{ d: string; fill: LogoFill; stroke?: boolean }> = [
  // Side handles, looping out from the shoulders.
  { d: 'M10.4 13.6c-2.4-.9-4.2.2-4.2 2.1 0 1.3.8 2.2 2.2 2.4', fill: 'milk', stroke: true },
  { d: 'M21.6 13.6c2.4-.9 4.2.2 4.2 2.1 0 1.3-.8 2.2-2.2 2.4', fill: 'milk', stroke: true },
  // Butter knob on a domed mushroom lid.
  { d: 'M14.6 4.9a1.4 1.4 0 0 1 2.8 0v.8h-2.8z', fill: 'butter' },
  { d: 'M9.6 9.4c0-2.3 2.9-3.9 6.4-3.9s6.4 1.6 6.4 3.9z', fill: 'milk' },
  { d: 'M9.6 9.9h12.8v1.6H9.6z', fill: 'milk' },
  // Neck, sloping shoulders and the can.
  {
    d: 'M12 11.2h8v1.2l2.6 2.3c.5.4.8 1.1.8 1.8V26a2.2 2.2 0 0 1-2.2 2.2H10.8A2.2 2.2 0 0 1 8.6 26v-9.5c0-.7.3-1.4.8-1.8l2.6-2.3z',
    fill: 'milk',
  },
  // The milk wave.
  { d: 'M8.6 19.4c2.5-1.5 4.9-1.5 7.4 0s4.9 1.5 7.4 0v2.9c-2.5 1.5-4.9 1.5-7.4 0s-4.9-1.5-7.4 0z', fill: 'blue' },
];

/**
 * The churn simplified for small sizes (the in-app logo at 32px, favicons):
 * no handles or lid rim, a short neck under an overhanging lid (what makes
 * it a churn and not a jar), and one bold wave, so it stays readable at 16px. The detailed LOGO_SHAPES are for home-screen icons.
 */
export const LOGO_SHAPES_SMALL: ReadonlyArray<{ d: string; fill: LogoFill; stroke?: boolean }> = [
  { d: 'M14 5.4a2 2 0 0 1 4 0v.8h-4z', fill: 'butter' },
  { d: 'M8.4 10.8c0-3.1 3.4-4.9 7.6-4.9s7.6 1.8 7.6 4.9v.2a.8.8 0 0 1-.8.8H9.2a.8.8 0 0 1-.8-.8z', fill: 'milk' },
  {
    d: 'M12 12.8h8v1.6l3.9 2.4c.6.4.9 1 .9 1.7v7.4a2.5 2.5 0 0 1-2.5 2.5H9.7a2.5 2.5 0 0 1-2.5-2.5v-7.4c0-.7.3-1.3.9-1.7L12 14.4z',
    fill: 'milk',
  },
  { d: 'M7.2 20.6c2.9-1.8 5.9-1.8 8.8 0s5.9 1.8 8.8 0v3.4c-2.9 1.8-5.9 1.8-8.8 0s-5.9-1.8-8.8 0z', fill: 'blue' },
];
