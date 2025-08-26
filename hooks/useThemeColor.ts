// hooks/useThemeColor.ts
import { useColorScheme } from 'react-native';
import { darkTheme, lightTheme } from '../theme/color';

// This hook returns the current theme color palette
export const useThemeColors = () => {
  const scheme = useColorScheme();
  return scheme === 'dark' ? darkTheme : lightTheme;
};
