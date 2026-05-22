import { ref } from "vue";
import { defineStore } from "pinia";
import { LanguageKey } from "@/types/world";

export const SUPPORTED_LANGUAGES = [LanguageKey.ID, LanguageKey.EN] as const;

export type LanguageCode = (typeof SUPPORTED_LANGUAGES)[number];

export const useLanguageStore = defineStore("language", () => {
  const getInitialLanguage = (): LanguageCode => {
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
    return SUPPORTED_LANGUAGES[0];
  };

  const languageCode = ref<LanguageCode>(getInitialLanguage());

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
    setLanguage(SUPPORTED_LANGUAGES[nextIndex] as LanguageCode);
  };

  const language = (textMap: Record<LanguageCode, string>) => {
    return textMap[languageCode.value] || textMap["en"];
  };

  const rawLanguageToString = (text: string | undefined): string => {
    try {
      if (typeof text === "string" && text.startsWith("{")) {
        const obj = JSON.parse(text) as Record<LanguageCode, string>;
        return language(obj);
      }
    } catch (e) {
      // fallback
    }
    return text ?? "";
  };

  return {
    languageCode,
    setLanguage,
    toggleLanguage,
    language,
    rawLanguageToString,
  };
});
