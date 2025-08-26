import { useEffect, useState } from 'react';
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
  TouchableOpacity,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useThemeColors } from '../../hooks/useThemeColor';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { resendOtp, verifyOtp } from '../(services)/api'; 
import React from 'react';
import Toast from 'react-native-toast-message';
import Images from '@/constants/Images';

export default function OTPScreen() {
  
  const router = useRouter();
  const { email, expectedOtp } = useLocalSearchParams();
  const [otp, setOtp] = useState('');
  const theme = useThemeColors();
  const emailValue = Array.isArray(email) ? email[0] : email;
  const handleVerify = async () => {
  try {
    const numericOtp = parseInt(otp, 10);
    if (isNaN(numericOtp)) {
      Toast.show({
        type: 'error',
        text1: 'Invalid OTP',
        text2: 'Please enter a valid numeric OTP',
      });
      return;
    }

    Toast.show({
      type: 'info',
      text1: 'Verifying OTP...',
    });

    const res = await verifyOtp({ email: emailValue as string, otp: otp });

    if (res.token) {
      const token = await AsyncStorage.getItem('token');
      const savedEmail = await AsyncStorage.getItem('email');

      if (token) await AsyncStorage.removeItem('token');
      if (savedEmail) await AsyncStorage.removeItem('email');

      await AsyncStorage.setItem('token', res.token);
      await AsyncStorage.setItem('email', emailValue ?? "");
    }

    const storedToken = await AsyncStorage.getItem('token');

    Toast.show({
      type: 'success',
      text1: 'OTP Verified',
      text2: 'Redirecting...',
    });

    router.replace('/(tabs)');
  } catch (err: any) {
    Toast.show({
      type: 'error',
      text1: 'OTP verification failed',
      text2: err.message || 'Something went wrong',
    });
  }
};

const [resendCooldown, setResendCooldown] = useState(false);
const [cooldownTime, setCooldownTime] = useState(0);

const handleResendOtp = async () => {
    if (resendCooldown) return;

    try {
      const savedEmail = email ?? '';

      if (!savedEmail) {
        Toast.show({
          type: 'error',
          text1: 'Cannot resend OTP',
          text2: 'Missing login credentials',
        });
        return;
      }

      Toast.show({
        type: 'info',
        text1: 'Resending OTP...',
      });

      setResendCooldown(true);
      setCooldownTime(30);
      setTimeout(() => setResendCooldown(false), 30000);

      await resendOtp(savedEmail);

      Toast.show({
        type: 'success',
        text1: 'OTP Resent',
        text2: 'Please check your email inbox',
      });
    } catch (err: any) {
      Toast.show({
        type: 'error',
        text1: 'Failed to resend OTP',
        text2: err.message || 'Something went wrong',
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
        <Text style={[styles.title, { color: theme.text }]}>Enter OTP</Text>
        <Text style={{ color: theme.text, marginBottom: 16 }}>
          OTP sent to: {email}
        </Text>

        <TextInput
          placeholder="Enter OTP"
          placeholderTextColor={theme.inputBorder}
          style={[styles.input, { borderColor: theme.inputBorder, color: theme.text }]}
          keyboardType="number-pad"
          value={otp}
          onChangeText={setOtp}
        />

        <Button title="Verify" onPress={handleVerify} color={theme.button} />

        <View style={{ marginTop: 12 }}>
          <TouchableOpacity onPress={handleResendOtp} disabled={resendCooldown}>
            <Text
              style={{
                color: resendCooldown ? theme.inputBorder : theme.link,
                textAlign: 'center',
                marginTop: 12,
                textDecorationLine: 'underline',
              }}
            >
              Resend OTP {resendCooldown ? `(${cooldownTime}s)` : ''}
            </Text>
          </TouchableOpacity>
        </View>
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
    justifyContent: 'center',
    flexGrow: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderRadius: 6,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
  },
});
