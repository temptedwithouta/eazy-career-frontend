import { useState } from 'react';
import Images from '@/constants/Images';
import {
  Image,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useThemeColors } from '../../hooks/useThemeColor';
import { loginUser } from '../(services)/api';
import React from 'react';
import Toast from 'react-native-toast-message';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const theme = useThemeColors();

  const handleLogin = async () => {
  if (!email || !password) {
    Toast.show({
      type: 'error',
      text1: 'Missing Fields',
      text2: 'Please fill in both email and password',
    });
    return;
  }

  Toast.show({
    type: 'info',
    text1: 'Logging in...',
  });

  try {
    const response = await loginUser({ email, password });

    Toast.show({
      type: 'success',
      text1: 'Login successful!',
    });

    router.push({
      pathname: '/(auth)/otp',
      params: {
        email: email,
        expectedOtp: response.otp,
      },
    });
  } catch (error: any) {
    Toast.show({
      type: 'error',
      text1: 'Login failed',
      text2: error.message || 'Something went wrong',
    });
  }
};

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1 }}
    >
      <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.scrollContent}>
        <View style={{ alignItems: 'center', marginTop: 40 }}>
          <Image
            source={Images.ezcareerLogo}
            style={{ width: 100, height: 100, marginBottom: 20 }}
            resizeMode="contain"
          />
        </View>
        <Text style={[styles.title, { color: theme.text }]}>EazyCareer</Text>
        <Text style={[styles.subtitle, { color: theme.text }]}>Login</Text>

        <TextInput
          placeholder="Email"
          placeholderTextColor={theme.inputBorder}
          style={[styles.input, { borderColor: theme.inputBorder, color: theme.text }]}
          value={email}
          onChangeText={setEmail}
        />
        <TextInput
          placeholder="Password"
          placeholderTextColor={theme.inputBorder}
          secureTextEntry
          style={[styles.input, { borderColor: theme.inputBorder, color: theme.text }]}
          value={password}
          onChangeText={setPassword}
        />

        <View style={styles.buttonContainer}>
          <Button title="Sign In" onPress={handleLogin} color={theme.button} />
        </View>

        <Text style={[styles.registerText, { color: theme.text }]}>
          Don’t have an account?
          <Text
            style={[styles.registerLink, { color: theme.link }]}
            onPress={() => router.replace('/(auth)/register')}
          >
            {' '}Register
          </Text>
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    paddingBottom: 60,
  },
  container: {
    padding: 24,
    paddingBottom: 60,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 20,
    textAlign: 'center',
    marginBottom: 24,
  },
  input: {
    borderWidth: 1,
    borderRadius: 6,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
  },
  buttonContainer: {
    marginTop: 8,
  },
  registerText: {
    marginTop: 24,
    textAlign: 'center',
    fontSize: 14,
  },
  registerLink: {
    fontWeight: 'bold',
  },
});
