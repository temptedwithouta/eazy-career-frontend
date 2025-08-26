import { useState } from 'react';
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
  Pressable,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useThemeColors } from '../../hooks/useThemeColor';
import React from 'react';
import Images from '@/constants/Images';
import DateTimePicker from '@react-native-community/datetimepicker';

export default function RegisterStep1() {
  const router = useRouter();
  const theme = useThemeColors();

  const [form, setForm] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    name: '',
    dateOfBirth: '',
    phoneNumber: '',
    role: 'Candidate',
  });

  const [secure, setSecure] = useState(true);
  const [secureConfirm, setSecureConfirm] = useState(true);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const handleDateChange = (event: any, selectedDate?: Date) => {
  setShowDatePicker(false);
  if (selectedDate) {
    const formatted = selectedDate.toISOString().split('T')[0]; // YYYY-MM-DD
    handleChange('dateOfBirth', formatted);
  }
};

  const handleChange = (key: string, value: string) => {
    setForm({ ...form, [key]: value });
  };

  const handleNext = () => {
    const { email, password, confirmPassword, name, dateOfBirth, phoneNumber } = form;
    if (!email || !password || !confirmPassword || !name || !dateOfBirth || !phoneNumber) {
      return alert('Please fill all fields.');
    }
    if (password !== confirmPassword) {
      return alert('Passwords do not match.');
    }

    router.push({
      pathname: '/(auth)/register-step2',
      params: form,
    });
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
        <Text style={[styles.subtitle, { color: theme.text }]}>Register</Text>

        <TextInput
          placeholder="Email"
          placeholderTextColor={theme.inputBorder}
          style={[styles.input, { borderColor: theme.inputBorder, color: theme.text }]}
          value={form.email}
          onChangeText={(val) => handleChange('email', val)}
        />

        <View style={styles.passwordWrapper}>
          <TextInput
            placeholder="Password"
            placeholderTextColor={theme.inputBorder}
            secureTextEntry={secure}
            style={[styles.input, { borderColor: theme.inputBorder, color: theme.text }]}
            value={form.password}
            onChangeText={(val) => handleChange('password', val)}
          />
          <Pressable style={styles.eye} onPress={() => setSecure(!secure)}>
            <Ionicons name={secure ? 'eye-off' : 'eye'} size={20} color={theme.text} />
          </Pressable>
        </View>

        <View style={styles.passwordWrapper}>
          <TextInput
            placeholder="Confirm Password"
            placeholderTextColor={theme.inputBorder}
            secureTextEntry={secureConfirm}
            style={[styles.input, { borderColor: theme.inputBorder, color: theme.text }]}
            value={form.confirmPassword}
            onChangeText={(val) => handleChange('confirmPassword', val)}
          />
          <Pressable style={styles.eye} onPress={() => setSecureConfirm(!secureConfirm)}>
            <Ionicons name={secureConfirm ? 'eye-off' : 'eye'} size={20} color={theme.text} />
          </Pressable>
        </View>

        <TextInput
          placeholder="Full Name"
          placeholderTextColor={theme.inputBorder}
          style={[styles.input, { borderColor: theme.inputBorder, color: theme.text }]}
          value={form.name}
          onChangeText={(val) => handleChange('name', val)}
        />

        {/* <TextInput
          placeholder="Date of Birth"
          placeholderTextColor={theme.inputBorder}
          style={[styles.input, { borderColor: theme.inputBorder, color: theme.text }]}
          value={form.dateOfBirth}
          onChangeText={(val) => handleChange('dateOfBirth', val)}
        /> */}
        <TouchableOpacity
          onPress={() => setShowDatePicker(true)}
          style={[styles.input, { borderColor: theme.inputBorder }]}
        >
          <Text style={{ color: form.dateOfBirth ? theme.text : theme.inputBorder }}>
            {form.dateOfBirth || 'Date of Birth'}
          </Text>
        </TouchableOpacity>

        {showDatePicker && (
          <DateTimePicker
            value={form.dateOfBirth ? new Date(form.dateOfBirth) : new Date()}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={handleDateChange}
            maximumDate={new Date()} // prevent future dates
          />
        )}

        <TextInput
          placeholder="Phone Number"
          placeholderTextColor={theme.inputBorder}
          keyboardType="phone-pad"
          style={[styles.input, { borderColor: theme.inputBorder, color: theme.text }]}
          value={form.phoneNumber}
          onChangeText={(val) => handleChange('phoneNumber', val)}
        />

        <View style={styles.radioGroup}>
          <Pressable style={styles.radioOption} onPress={() => handleChange('role', 'Candidate')}>
            <Ionicons
              name={form.role === 'Candidate' ? 'radio-button-on' : 'radio-button-off'}
              size={20}
              color={theme.link}
            />
            <Text style={[styles.radioLabel, { color: theme.text }]}>Candidate</Text>
          </Pressable>

          <Pressable style={styles.radioOption} onPress={() => handleChange('role', 'Recruiter')}>
            <Ionicons
              name={form.role === 'Recruiter' ? 'radio-button-on' : 'radio-button-off'}
              size={20}
              color={theme.link}
            />
            <Text style={[styles.radioLabel, { color: theme.text }]}>Recruiter</Text>
          </Pressable>
        </View>

        <Button title="Next" onPress={handleNext} color={theme.button} />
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
  title: { fontSize: 32, fontWeight: 'bold', textAlign: 'center', marginBottom: 4 },
  subtitle: { fontSize: 20, textAlign: 'center', marginBottom: 24 },
  input: {
    borderWidth: 1,
    borderRadius: 6,
    padding: 12,
    paddingRight: 40,
    marginBottom: 16,
    fontSize: 16,
  },
  passwordWrapper: {
    position: 'relative',
  },
  eye: {
    position: 'absolute',
    right: 12,
    top: 14,
  },
  radioGroup: {
    flexDirection: 'column',
    gap: 12,
    marginBottom: 24,
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  radioLabel: {
    fontSize: 16,
  },
});
