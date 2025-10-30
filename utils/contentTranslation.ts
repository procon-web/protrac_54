import { generateText } from '@rork/toolkit-sdk';
import { LanguageCode } from '@/constants/languages';

const LANGUAGE_NAMES: Record<LanguageCode, string> = {
  en: 'English',
  vi: 'Vietnamese',
  es: 'Spanish',
  fr: 'French',
  zh: 'Chinese (Simplified)',
  ja: 'Japanese',
  ko: 'Korean',
  th: 'Thai',
  id: 'Indonesian',
};

export type TranslatableContent = {
  [key: string]: string | undefined;
};

export async function translateContent(
  content: TranslatableContent,
  targetLanguage: LanguageCode
): Promise<TranslatableContent> {
  console.log(`Translating content to ${targetLanguage}...`);

  if (targetLanguage === 'en') {
    return content;
  }

  try {
    const contentText = Object.entries(content)
      .filter(([_, value]) => value && value.trim() !== '')
      .map(([key, value]) => `${key}: ${value}`)
      .join('\n');

    if (!contentText.trim()) {
      console.log('No content to translate');
      return content;
    }

    const prompt = `Translate the following content to ${LANGUAGE_NAMES[targetLanguage]}. 
Maintain the same format with "key: value" structure. 
Only translate the values, keep the keys in English.
If a value is a technical term, proper name, or identifier (like "RFI-2025-001"), keep it as is.

Content to translate:
${contentText}

Return only the translated content in the same format, no explanations.`;

    const translatedText = await generateText({ 
      messages: [{ role: 'user', content: prompt }] 
    });

    const translatedContent: TranslatableContent = {};
    const lines = translatedText.trim().split('\n');
    
    for (const line of lines) {
      const colonIndex = line.indexOf(':');
      if (colonIndex > 0) {
        const key = line.substring(0, colonIndex).trim();
        const value = line.substring(colonIndex + 1).trim();
        if (key in content) {
          translatedContent[key] = value;
        }
      }
    }

    Object.keys(content).forEach(key => {
      if (!(key in translatedContent)) {
        translatedContent[key] = content[key];
      }
    });

    console.log(`Translation to ${targetLanguage} completed`);
    return translatedContent;
  } catch (error) {
    console.error('Translation error:', error);
    return content;
  }
}

export function extractTranslatableFields<T extends Record<string, any>>(
  item: T,
  fields: (keyof T)[]
): TranslatableContent {
  const content: TranslatableContent = {};
  fields.forEach(field => {
    const value = item[field];
    if (typeof value === 'string') {
      content[String(field)] = value;
    }
  });
  return content;
}

export function mergeTranslatedContent<T extends Record<string, any>>(
  original: T,
  translated: TranslatableContent
): T {
  const result = { ...original };
  Object.keys(translated).forEach(key => {
    if (key in result && translated[key] !== undefined) {
      (result as any)[key] = translated[key];
    }
  });
  return result;
}
