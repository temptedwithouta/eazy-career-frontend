// app/index.tsx
import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import { useThemeColors } from '@/hooks/useThemeColor';
import React from 'react';

export default function SplashScreen() {
  const router = useRouter();
  const theme = useThemeColors();

  useEffect(() => {
    const checkLogin = async () => {
      await new Promise(res => setTimeout(res, 1000)); // splash delay
      const token = await AsyncStorage.getItem('token');
      router.replace(token ? '/(tabs)' : '/(auth)/login');
    };

    checkLogin();
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.logo, { color: theme.link }]}>💼 EazyCareer</Text>
      <Text style={[styles.subtitle, { color: theme.text }]}>
        Making IT careers easy.
      </Text>
      <ActivityIndicator size="large" color={theme.link} style={{ marginTop: 32 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  logo: {
    fontSize: 40,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 16,
    marginTop: 12,
    textAlign: 'center',
  },
});
