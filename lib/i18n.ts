export const langs = ["en", "fr"] as const;
export type Lang = (typeof langs)[number];
/** Text in every language. Leaving one out is a type error. */
export type Text = Record<Lang, string>;

export const isLang = (value: string): value is Lang =>
  (langs as readonly string[]).includes(value);
