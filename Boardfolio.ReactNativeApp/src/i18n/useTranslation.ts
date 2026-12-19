import { useLocales } from "expo-localization";
import type { TranslateOptions } from "i18n-js";
import { useMemo } from "react";

import {
    createI18n,
    resolveLocale,
    type TranslationKey,
} from "./i18n";

export function useTranslation() {
    const deviceLocales = useLocales();
    const deviceLanguageTag =
        deviceLocales[0]?.languageTag;

    return useMemo(() => {
        const locale = resolveLocale(deviceLanguageTag);
        const i18n = createI18n(locale);

        return {
            locale,
            t(
                key: TranslationKey,
                options?: TranslateOptions,
            ): string {
                return i18n.t(key, options);
            }
        };
    }, [deviceLanguageTag]);
}