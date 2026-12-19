import { I18n } from "i18n-js";

import { enUS } from "./locales/en-US";

export const DEFAULT_LOCALE = "en-US";

export const SUPPORTED_LOCALES = [
  DEFAULT_LOCALE,
] as const;

export type SupportedLocale =
  (typeof SUPPORTED_LOCALES)[number];

const translations = {
  "en-US": enUS,
};

export function resolveLocale(
  requestedLocale?: string,
): SupportedLocale {
  if (!requestedLocale) {
    return DEFAULT_LOCALE;
  }

  const normalized = requestedLocale.toLowerCase();

  const exactMatch = SUPPORTED_LOCALES.find(
    (locale) => locale.toLowerCase() === normalized,
  );

  if (exactMatch) {
    return exactMatch;
  }

  const requestedLanguage = normalized.split("-")[0];

  return (
    SUPPORTED_LOCALES.find(
      (locale) =>
        locale.split("-")[0].toLowerCase() ===
        requestedLanguage,
    ) ?? DEFAULT_LOCALE
  );
}

export function createI18n(
  locale: SupportedLocale,
): I18n {
  const i18n = new I18n(translations);

  i18n.defaultLocale = DEFAULT_LOCALE;
  i18n.enableFallback = true;
  i18n.locale = locale;

  return i18n;
}

type NestedTranslationKeys<T> = {
  [Key in keyof T & string]:
    T[Key] extends string
      ? Key
      : T[Key] extends Record<string, unknown>
        ? `${Key}.${NestedTranslationKeys<T[Key]>}`
        : never;
}[keyof T & string];

export type TranslationKey =
  NestedTranslationKeys<typeof enUS>;