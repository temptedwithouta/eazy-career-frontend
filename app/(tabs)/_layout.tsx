// app/(tabs)/_layout.tsx
import { Tabs, useRouter } from 'expo-router';
import { Button, Alert, View, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useThemeColors } from '@/hooks/useThemeColor';
import React, { useEffect, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { getUserProfile, UserProfile } from '../(services)/api';


export default function TabsLayout() {
  const theme = useThemeColors();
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

  const [user, setUser] = useState<UserProfile | null>(null);
  const [role, setRole] = useState<'Candidate' | 'Recruiter' | null>(null);
  useEffect(() => {
      const fetchProfile = async () => {
        try {
          const profile = await getUserProfile();
          setUser(profile);
          if (profile && profile.company) {
            setRole('Recruiter');
          } else {
            setRole('Candidate');
          }
        } catch (err) {
          console.error('Failed to fetch profile:', err);
        }
      };
      fetchProfile();
    }, []);
  

  return (
    <Tabs
      screenOptions={{
        headerShown: false, 
        headerStyle: { backgroundColor: theme.background },
        headerTitleStyle: { color: theme.text },
        headerRight: () => (
          <Button title="Logout" onPress={handleLogout} color={theme.link} />
        ),
        tabBarActiveTintColor: theme.link,
        tabBarInactiveTintColor: theme.text,
        tabBarStyle: { backgroundColor: theme.background },
      }}
    >
      <Tabs.Screen name="index" options={{
                tabBarIcon: ({  }) => (
                  <Ionicons name="home" size={25} color={'grey'} /> 
                ),
                title: '', 
      }} />
      <Tabs.Screen name="explore" options={{
                tabBarIcon: ({  }) => (
                  <Ionicons name="search" size={25} color={'grey'} /> 
                ),
                title: '', 
      }} />
      <Tabs.Screen name="role" options={{
                tabBarIcon: ({  }) => (
                  <Ionicons name="stats-chart" size={25} color={'grey'} /> 
                ),
                title: '', 
      }} />
      
      <Tabs.Screen name="profile" options={{
                tabBarIcon: ({  }) => (
                  <Ionicons name="person" size={25} color={'grey'} /> 
                ),
                title: '', 
      }} />
    </Tabs>
  );
}
