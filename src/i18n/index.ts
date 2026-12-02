import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./en.json";
import fa from "./fa.json";

export async function initI18n(lang: string) {
  if (i18n.isInitialized) {
    await i18n.changeLanguage(lang);
    return;
  }
  await i18n.use(initReactI18next).init({
    resources: { en: { translation: en }, fa: { translation: fa } },
    lng: lang,
    fallbackLng: "en",
    interpolation: { escapeValue: false },
  });
}

export default i18n;
