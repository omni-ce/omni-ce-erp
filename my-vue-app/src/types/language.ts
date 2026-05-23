import { LanguageKey } from "@/types/world";

export interface LanguageText {
  // landing

  // shared
  error: {
    client: {
      badRequest: string;
      unauthorized: string;
      notFound: string;
      forbidden: string;
    };
    server: {
      internalServerError: string;
      serviceUnavailable: string;
      unknownError: string;
      unknownErrorCode: string;
    };
  };
}

interface Language {
  code: LanguageKey;
  text: LanguageText;
}

export default Language;
