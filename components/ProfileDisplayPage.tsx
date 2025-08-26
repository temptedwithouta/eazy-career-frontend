import React from 'react';
import {
  Image,
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  SafeAreaView,
} from 'react-native';
import { useThemeColors } from '@/hooks/useThemeColor';
import Toast from 'react-native-toast-message';
import dayjs from 'dayjs';
import { getUserProfile, updateUserProfile} from '@/app/(services)/api';
import { UserProfile } from '@/app/(tabs)/profile';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import Images from '@/constants/Images';


type Props = {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile | null>>;
};

export default function ProfilePage({ user, setUser }: Props) {
  const theme = useThemeColors();
  const [isEditing, setIsEditing] = React.useState(false);
  const [tempValues, setTempValues] = React.useState<Record<string, string>>(
    Object.fromEntries(
      Object.entries(user).map(([k, v]) => [k, String(v ?? '')])
    )
  );

  const formatDate = (val: string) => {
    const date = dayjs(val);
    return date.isValid() ? date.format('DD MMMM YYYY') : val;
  };

  const renderField = (
    label: string,
    key: keyof UserProfile,
    isSecure = false
  ) => {
    const value = tempValues[key] ?? '';

    return (
      <View style={styles.field} key={key}>
        {isEditing ? (
          <>
            <Text style={[styles.labelText, { color: theme.text }]}>{label}</Text>
            <TextInput
              value={key === 'dateOfBirth' ? dayjs(value).format('YYYY-MM-DD') : value}
              secureTextEntry={isSecure}
              editable={key !== 'email'}
              onChangeText={(val) =>
                setTempValues((prev) => ({ ...prev, [key]: val }))
              }
              style={[
                styles.input,
                {
                  color: key === 'email' ? '#888' : theme.text,
                  borderColor: theme.inputBorder,
                  backgroundColor: theme.background,
                },
              ]}
            />
          </>
        ) : (
          <View style={styles.rowDisplay}>
            <Text style={[styles.labelText, { color: theme.text }]}>{label}</Text>
            <Text style={[styles.colon, { color: theme.text }]}>:</Text>
            <Text style={[styles.valueText, { color: theme.text }]}>
              {key === 'dateOfBirth' ? formatDate(value) : value || '-'}
            </Text>
          </View>
        )}
      </View>
    );
  };

  const handleSave = async () => {
    Toast.show({ type: 'info', text1: 'Updating profile...' });

    try {
      const { email, ...cleaned } = {
        ...user,
        ...tempValues,
        dateOfBirth: dayjs(tempValues.dateOfBirth).format('YYYY-MM-DD'),
      };

      await updateUserProfile(cleaned);

      const refreshed = await getUserProfile();
      setUser(refreshed);
      setTempValues(
        Object.fromEntries(
          Object.entries(refreshed).map(([k, v]) => [k, String(v ?? '')])
        )
      );
      Toast.show({ type: 'success', text1: 'Profile updated!' });
      setIsEditing(false);
    } catch (e: any) {
      Toast.show({
        type: 'error',
        text1: 'Update failed',
        text2: e?.message || 'Something went wrong',
      });
    }
  };

  const handleCancel = () => {
    setTempValues(
      Object.fromEntries(Object.entries(user).map(([k, v]) => [k, String(v ?? '')]))
    );
    setIsEditing(false);
  };

  const router = useRouter();
  const handleLogout = () => {
    const logoutAndRedirect = () => {
      AsyncStorage.removeItem('token')
        .then(() => {
          router.replace('/(auth)/login');
        })
        .catch(err => {
          Alert.alert('Error', 'Failed to logout');
          console.error('Logout error:', err);
        });
    };

    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: logoutAndRedirect,
      },
    ]);
  };

    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
        
        <View style={[styles.container, { flex: 1 }]}>
          <View style={styles.headerRow}>
            <Text style={[styles.headerText, { color: theme.text }]}>Profile</Text>
            <TouchableOpacity onPress={handleLogout}>
              <Ionicons name="log-out-outline" size={30} color={theme.text} />
            </TouchableOpacity>
          </View>
          <View style={{ alignItems: 'center', marginTop: 40 }}>
            <Image
              source={Images.ezcareerLogo}
              style={{ width: 100, height: 100, marginBottom: 20 }}
              resizeMode="contain"
            />
          </View>

          {/* Scrollable Fields */}
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={styles.bodyContainer}
            keyboardShouldPersistTaps="handled"
          >
            {renderField('Name', 'name')}
            {renderField('Date of Birth', 'dateOfBirth')}
            {renderField('Email', 'email')}
            {renderField('Phone Number', 'phoneNumber')}
            {renderField('Portofolio', 'portofolio')}
            {renderField('About Me', 'aboutMe')}
            {renderField('Domicile', 'domicile')}

            {user.role === 'Recruiter' && (
              <>
                {renderField('Position', 'position')}
                {renderField('Company', 'company')}
              </>
            )}

            {!isEditing ? (
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: theme.link }]}
                onPress={() => setIsEditing(true)}
              >
                <Text style={styles.actionButtonText}>Edit</Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.buttonRow}>
                <TouchableOpacity
                  style={[styles.actionButton, { backgroundColor: '#f44336' }]}
                  onPress={handleCancel}
                >
                  <Text style={styles.actionButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, { backgroundColor: '#4CAF50' }]}
                  onPress={handleSave}
                >
                  <Text style={styles.actionButtonText}>Save</Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        </View>
      </SafeAreaView>
    );
}


const styles = StyleSheet.create({
  container: { padding: 24, paddingBottom: 60 },
  bodyContainer: { padding: 10, paddingBottom: 60 },
  header: { fontSize: 26, fontWeight: 'bold', marginBottom: 30,},
  field: { marginBottom: 16 },
  rowDisplay: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  labelText: { fontWeight: '600', fontSize: 16, width: 130 },
  colon: { fontSize: 16, marginRight: 6 },
  valueText: { fontSize: 16, flexShrink: 1, flexWrap: 'wrap' },
  input: {
    fontSize: 16,
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  actionButton: {
    marginTop: 24,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 6,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 24,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
    marginVertical: 10,
    marginTop: 10,
  },
  headerText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
});
