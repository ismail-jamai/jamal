import { useStore } from '../store';
import { translations } from '../i18n/translations';

export const useTranslation = () => {
  const language = useStore((state) => state.settings.language);

  const t = (key: string, fallback?: string): string => {
    const keys = key.split('.');
    let value: any = translations;
    
    for (const k of keys) {
      if (value && value[k]) {
        value = value[k];
      } else {
        return fallback || key;
      }
    }

    if (typeof value === 'object' && value[language]) {
      return value[language];
    }

    return fallback || key;
  };

  return { t, language };
};
