import { useState } from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, View } from 'react-native';
import { Languages } from 'lucide-react-native';
import Colors from '@/constants/colors';
import Spacing from '@/constants/spacing';
import { useLanguage } from '@/contexts/LanguageContext';
import { translateContent, extractTranslatableFields, mergeTranslatedContent } from '@/utils/contentTranslation';

type TranslateButtonProps<T extends Record<string, any>> = {
  item: T;
  fields: (keyof T)[];
  onTranslate: (translatedItem: T) => void;
  size?: 'small' | 'medium';
};

export default function TranslateButton<T extends Record<string, any>>({
  item,
  fields,
  onTranslate,
  size = 'medium',
}: TranslateButtonProps<T>) {
  const { t, currentLanguage } = useLanguage();
  const [isTranslating, setIsTranslating] = useState(false);
  const [isTranslated, setIsTranslated] = useState(false);
  const [translatedItem, setTranslatedItem] = useState<T | null>(null);

  const handleTranslate = async () => {
    if (isTranslated && translatedItem) {
      onTranslate(translatedItem);
      setIsTranslated(false);
      setTranslatedItem(null);
      return;
    }

    setIsTranslating(true);
    try {
      const content = extractTranslatableFields(item, fields);
      const translated = await translateContent(content, currentLanguage);
      const newItem = mergeTranslatedContent(item, translated);
      
      setTranslatedItem(newItem);
      setIsTranslated(true);
      onTranslate(newItem);
    } catch (error) {
      console.error('Translation error:', error);
    } finally {
      setIsTranslating(false);
    }
  };

  if (currentLanguage === 'en') {
    return null;
  }

  const buttonSize = size === 'small' ? styles.buttonSmall : styles.buttonMedium;
  const textSize = size === 'small' ? styles.textSmall : styles.textMedium;

  return (
    <TouchableOpacity
      style={[styles.button, buttonSize, isTranslated && styles.buttonTranslated]}
      onPress={handleTranslate}
      disabled={isTranslating}
    >
      {isTranslating ? (
        <ActivityIndicator size="small" color={Colors.primary} />
      ) : (
        <View style={styles.content}>
          <Languages size={size === 'small' ? 14 : 16} color={isTranslated ? Colors.success : Colors.primary} />
          <Text style={[styles.text, textSize, isTranslated && styles.textTranslated]}>
            {isTranslated ? t.common.viewOriginal : t.common.translate}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 6 as const,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  buttonSmall: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    minHeight: 28,
  },
  buttonMedium: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    minHeight: 36,
  },
  buttonTranslated: {
    borderColor: Colors.success,
    backgroundColor: `${Colors.success}10` as any,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  text: {
    color: Colors.primary,
    fontWeight: '600' as const,
  },
  textSmall: {
    fontSize: 12,
  },
  textMedium: {
    fontSize: 14,
  },
  textTranslated: {
    color: Colors.success,
  },
});
