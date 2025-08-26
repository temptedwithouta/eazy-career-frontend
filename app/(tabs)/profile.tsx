import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { useThemeColors } from '@/hooks/useThemeColor';
import { getUserProfile } from '../(services)/api';
import ProfilePage from '@/components/ProfileDisplayPage';


export type UserProfile = {
  role?: 'Candidate' | 'Recruiter';
  name: string;
  dateOfBirth: string;
  email?: string;
  phoneNumber: string;
  password?: string;
  position?: string;
  company?: string;
  portofolio?: string;
  aboutMe?: string;
  domicile?: string;
};

export default function ProfileScreen() {
  const theme = useThemeColors();
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const profile = await getUserProfile();
        setUser(profile);
      } catch (err) {
        console.error('Failed to fetch profile:', err);
      }
    };
    fetchProfile();
  }, []);

  if (!user) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 100 }}>
        <Text style={{ color: theme.text }}>Loading...</Text>
      </View>
    );
  }

  return <ProfilePage user={user} setUser={setUser} />;
}
