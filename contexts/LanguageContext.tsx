import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { LanguageCode, AVAILABLE_LANGUAGES } from '@/constants/languages';
import { translations, TranslationKeys } from '@/constants/translations';

type LanguageState = {
  currentLanguage: LanguageCode;
  availableLanguages: LanguageCode[];
  enabledLanguages: LanguageCode[];
  translations: TranslationKeys;
  setLanguage: (language: LanguageCode) => Promise<void>;
  setEnabledLanguages: (languages: LanguageCode[]) => Promise<void>;
  cycleLanguage: () => void;
  t: TranslationKeys;
};

export const [LanguageProvider, useLanguage] = createContextHook<LanguageState>(() => {
  const [currentLanguage, setCurrentLanguage] = useState<LanguageCode>('en');
  const [enabledLanguages, setEnabledLanguagesState] = useState<LanguageCode[]>(['en']);

  const loadLanguageSettings = useCallback(async () => {
    try {
      const storedLanguage = await AsyncStorage.getItem('current_language');
      const storedEnabledLanguages = await AsyncStorage.getItem('enabled_languages');
      
      if (storedLanguage && storedLanguage in translations) {
        setCurrentLanguage(storedLanguage as LanguageCode);
      }
      
      if (storedEnabledLanguages) {
        const parsed = JSON.parse(storedEnabledLanguages) as LanguageCode[];
        const validLanguages = parsed.filter(lang => lang in translations);
        if (validLanguages.length > 0 && validLanguages.includes('en')) {
          setEnabledLanguagesState(validLanguages);
        }
      }
    } catch (error) {
      console.error('Load language settings error:', error);
    }
  }, []);

  useEffect(() => {
    loadLanguageSettings();
  }, [loadLanguageSettings]);

  const setLanguage = useCallback(async (language: LanguageCode) => {
    try {
      await AsyncStorage.setItem('current_language', language);
      setCurrentLanguage(language);
      console.log(`Language changed to: ${language}`);
    } catch (error) {
      console.error('Set language error:', error);
    }
  }, []);

  const setEnabledLanguages = useCallback(async (languages: LanguageCode[]) => {
    try {
      if (!languages.includes('en')) {
        languages = ['en', ...languages];
      }
      
      const validLanguages = languages.filter(lang => lang in translations);
      const uniqueLanguages = Array.from(new Set(validLanguages));
      const limitedLanguages = uniqueLanguages.slice(0, 3);
      
      await AsyncStorage.setItem('enabled_languages', JSON.stringify(limitedLanguages));
      setEnabledLanguagesState(limitedLanguages);
      
      if (!limitedLanguages.includes(currentLanguage)) {
        setCurrentLanguage('en');
        await AsyncStorage.setItem('current_language', 'en');
      }
      
      console.log(`Enabled languages set to: ${limitedLanguages.join(', ')}`);
    } catch (error) {
      console.error('Set enabled languages error:', error);
    }
  }, [currentLanguage]);

  const cycleLanguage = useCallback(() => {
    if (enabledLanguages.length > 1) {
      const currentIndex = enabledLanguages.indexOf(currentLanguage);
      const nextIndex = (currentIndex + 1) % enabledLanguages.length;
      setLanguage(enabledLanguages[nextIndex]);
    }
  }, [enabledLanguages, currentLanguage, setLanguage]);

  const currentTranslations = useMemo(() => {
    return translations[currentLanguage] || translations.en;
  }, [currentLanguage]);

  return useMemo(() => ({
    currentLanguage,
    availableLanguages: AVAILABLE_LANGUAGES.map(l => l.code),
    enabledLanguages,
    translations: currentTranslations,
    setLanguage,
    setEnabledLanguages,
    cycleLanguage,
    t: currentTranslations,
  }), [currentLanguage, enabledLanguages, currentTranslations, setLanguage, setEnabledLanguages, cycleLanguage]);
});
