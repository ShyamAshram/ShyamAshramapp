import { StyleSheet } from 'react-native';

export * from './colors';
export * from './tokens';
export { globalStyles } from './Theme.web';

export const webOnly = StyleSheet.create({
  noOutline: { outlineStyle: 'none' } as any,
  notAllowed: { cursor: 'not-allowed' } as any,
  progress: { cursor: 'progress' } as any,
});