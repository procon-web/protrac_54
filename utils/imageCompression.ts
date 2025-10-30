import * as ImageManipulator from 'expo-image-manipulator';
import { Platform } from 'react-native';

export type CompressionOptions = {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
};

const DEFAULT_OPTIONS: Required<CompressionOptions> = {
  maxWidth: 1920,
  maxHeight: 1920,
  quality: 0.8,
};

export async function compressImage(
  uri: string,
  options: CompressionOptions = {}
): Promise<string> {
  try {
    const { maxWidth, maxHeight, quality } = { ...DEFAULT_OPTIONS, ...options };

    console.log('Compressing image:', uri);

    if (Platform.OS === 'web') {
      console.log('Web platform detected, skipping compression');
      return uri;
    }

    const result = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: maxWidth, height: maxHeight } }],
      { compress: quality, format: ImageManipulator.SaveFormat.JPEG }
    );

    console.log('Image compressed successfully:', result.uri);
    return result.uri;
  } catch (error) {
    console.error('Image compression failed:', error);
    return uri;
  }
}

export async function compressImages(
  uris: string[],
  options: CompressionOptions = {}
): Promise<string[]> {
  console.log(`Compressing ${uris.length} images...`);
  
  const compressedUris = await Promise.all(
    uris.map(uri => compressImage(uri, options))
  );
  
  console.log('All images compressed');
  return compressedUris;
}
