/**
 * The TastyMaziwa mark: a white glass milk bottle with a butter-yellow cap
 * and a blue milk drop on its label, on a dairy-blue tile. Shared by the Logo component and scripts/make-icons.mts, so the app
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

/** The bottle on a 32×32 grid; the tile behind it is the full square. */
export const LOGO_SHAPES: ReadonlyArray<{ d: string; fill: LogoFill; stroke?: boolean }> = [
  // Cap, with a rim that overhangs the neck.
  { d: 'M13 4.3a1.3 1.3 0 0 1 1.3-1.3h3.4a1.3 1.3 0 0 1 1.3 1.3V6.6H13z', fill: 'butter' },
  { d: 'M12.4 6.2h7.2a.6.6 0 0 1 .6.6v.6a.6.6 0 0 1-.6.6h-7.2a.6.6 0 0 1-.6-.6v-.6a.6.6 0 0 1 .6-.6z', fill: 'butter' },
  // Neck, rounded shoulders and the body.
  { d: 'M13.4 8h5.2v1.8C18.6 12.6 23 13 23 17.4v8.1a3 3 0 0 1-3 3h-8a3 3 0 0 1-3-3v-8.1C9 13 13.4 12.6 13.4 9.8z', fill: 'milk' },
  // The milk drop on the label.
  { d: 'M16 16.4c-.3.5-3 3.7-3 5.7a3 3 0 0 0 6 0c0-2-2.7-5.2-3-5.7z', fill: 'blue' },
];

/**
 * The bottle for small sizes (the in-app logo at 32px, favicons): a plain cap
 * and a bigger bottle and drop, so it stays readable at 16px. The detailed
 * LOGO_SHAPES are for home-screen icons and the sign-in pages.
 */
export const LOGO_SHAPES_SMALL: ReadonlyArray<{ d: string; fill: LogoFill; stroke?: boolean }> = [
  { d: 'M12.2 4.2a1.4 1.4 0 0 1 1.4-1.4h4.8a1.4 1.4 0 0 1 1.4 1.4v2.8h-7.6z', fill: 'butter' },
  {
    d: 'M13 7.8h6v1.9c0 3 5 3.3 5 7.9v7.6a3.1 3.1 0 0 1-3.1 3.1H11.1A3.1 3.1 0 0 1 8 25.2v-7.6c0-4.6 5-4.9 5-7.9z',
    fill: 'milk',
  },
  { d: 'M16 17c-.3.5-3.2 3.9-3.2 6a3.2 3.2 0 0 0 6.4 0c0-2.1-2.9-5.5-3.2-6z', fill: 'blue' },
];
