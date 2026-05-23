import { ref, computed } from "vue";
import { defineStore } from "pinia";

import { LanguageKey } from "@/types/world";
import type { LanguageText } from "@/types/language";
import languages from "@/languages";

export const SUPPORTED_LANGUAGES = languages.map((l) => l.code);

export type LanguageCode = LanguageKey;

export const useLanguageStore = defineStore("language", () => {
  const getInitialLanguage = (): LanguageCode => {
    try {
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        const lang = params.get("lang") as LanguageKey;
        if (lang && SUPPORTED_LANGUAGES.includes(lang)) {
          localStorage.setItem(
            "app-language",
            JSON.stringify({ state: { languageCode: lang } }),
          );
          return lang;
        }
      }
    } catch (e) {
      // ignore
    }
    try {
      const saved = localStorage.getItem("app-language");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.state?.languageCode) {
          return parsed.state.languageCode;
        }
      }
    } catch (e) {
      // ignore
    }
    return SUPPORTED_LANGUAGES[0] || LanguageKey.ID;
  };

  const languageCode = ref<LanguageCode>(getInitialLanguage());

  const currentText = computed<LanguageText>(() => {
    const lang = languages.find((l) => l.code === languageCode.value);
    if (lang) return lang.text;
    const fallback = languages[0];
    return fallback ? fallback.text : ({} as LanguageText);
  });

  const setLanguage = (code: LanguageCode) => {
    languageCode.value = code;
    try {
      localStorage.setItem(
        "app-language",
        JSON.stringify({ state: { languageCode: code } }),
      );
    } catch (e) {
      // ignore
    }
  };

  const toggleLanguage = () => {
    const currentIndex = SUPPORTED_LANGUAGES.indexOf(languageCode.value);
    const nextIndex = (currentIndex + 1) % SUPPORTED_LANGUAGES.length;
    const nextLang = SUPPORTED_LANGUAGES[nextIndex];
    if (nextLang) {
      setLanguage(nextLang);
    }
  };

  /**
   * Get translation by dot-notation key path.
   * Example: language("landing_badge") or language("error.client.badRequest")
   */
  const language = (key: string): string => {
    const text = currentText.value;
    // Support dot-notation for nested keys (e.g. "error.client.badRequest")
    const parts = key.split(".");

    let value: any = text;
    for (const part of parts) {
      if (value && typeof value === "object" && part in value) {
        value = value[part];
      } else {
        return key; // fallback to key itself
      }
    }
    return typeof value === "string" ? value : key;
  };

  const rawLanguageToString = (text: string | undefined): string => {
    try {
      if (typeof text === "string" && text.startsWith("{")) {
        const obj = JSON.parse(text) as Record<LanguageCode, string>;
        return obj[languageCode.value] || obj["en"] || text;
      }
    } catch (e) {
      // fallback
    }
    return text ?? "";
  };

  return {
    languageCode,
    currentText,
    setLanguage,
    toggleLanguage,
    language,
    rawLanguageToString,
  };
});
