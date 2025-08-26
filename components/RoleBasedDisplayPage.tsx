import React from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ScrollView,
  useColorScheme,
  Button,
  TouchableOpacity,
  Alert,
  SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { darkTheme, lightTheme } from '@/theme/color';

type Props = {
  role: 'Candidate' | 'Recruiter' | null;
  sfiaScores: Record<string, number> | [];
  postedJobs: { id: string; title: string; location: string }[];
};

export default function RoleBasedDisplayPage({ role, sfiaScores, postedJobs }: Props) {
  const rawColorScheme = useColorScheme();
  const colorScheme: 'light' | 'dark' = rawColorScheme ?? 'light';
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;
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

  if (role === 'Candidate') {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <View style={styles.headerRow}>
        <Text style={[styles.header, { color: theme.text }]}>SFIA Skill Stats</Text>
          <TouchableOpacity onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={30} color={theme.text} />
          </TouchableOpacity>
        </View>
      <ScrollView contentContainerStyle={[styles.container]}>
        {Object.entries(sfiaScores).map(([skill, score]) => (
          <View key={skill} style={styles.skillRow}>
            <Text style={[styles.skillLabel, { color: theme.text }]}>{skill}</Text>
            <View
              style={[
                styles.barBackground,
                { backgroundColor: theme.inputBorder },
              ]}
            >
              <View
                style={[
                  styles.barFill,
                  {
                    width: `${(score / 5) * 100}%`,
                    backgroundColor: getColorForSkill(skill, colorScheme),
                  },
                ]}
              />
            </View>
            <Text style={[styles.scoreText, { color: theme.text }]}>
              {score.toFixed(2)}
            </Text>
          </View>
        ))}

        <View style={{ marginTop: 32 }}>
          <TouchableOpacity
            style={[styles.sfiaButton, { backgroundColor: theme.link }]}
            onPress={() =>
              router.push({
                pathname: '/register-step2',
                params: {
                  role: 'Candidate',
                  name: 'YourName',
                  email: 'user@example.com',
                  phoneNumber: '081234567890',
                  dateOfBirth: '2000-01-01',
                  password: 'secret123',
                  isUpdate: 'true',
                },
              })
            }
          >
            <Text style={styles.sfiaButtonText}>Update SFIA Scores</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
  } else {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
        <View style={styles.headerRow}>
          <Text style={[styles.header, { color: theme.text }]}>Coming soon...</Text>
          <TouchableOpacity onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={30} color={theme.text} />
          </TouchableOpacity>
        </View>

        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={[styles.header, { color: theme.text }]}>Coming soon...</Text>
        </View>
      </SafeAreaView>
    );
  }

}

const getColorForSkill = (skill: string, mode: 'light' | 'dark') => {
  const lightColors: Record<string, string> = {
    AIFL: '#4caf50',   
    DTAN: '#2196f3', 
    CLCO: '#ff9800',  
    SCTY: '#f44336',  
    PRMG: '#9c27b0',   
    ADAP: '#00bcd4',  
    COMS: '#e91e63',  
    TEAM: '#3f51b5',  
    WEBD: '#8bc34a',   
    MOBD: '#ffc107',   
  };

  const darkColors: Record<string, string> = {
    AIFL: '#81c784',   
    DTAN: '#64b5f6',   
    CLCO: '#ffb74d',   
    SCTY: '#e57373', 
    PRMG: '#ba68c8',   
    ADAP: '#4dd0e1',   
    COMS: '#f06292',  
    TEAM: '#7986cb',   
    WEBD: '#aed581',   
    MOBD: '#ffe082',   
  };

  return mode === 'dark'
    ? darkColors[skill] || '#90caf9'
    : lightColors[skill] || '#999';
};


const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 80,
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  skillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  skillLabel: {
    width: 50,
    fontSize: 14,
    fontWeight: '600',
  },
  barBackground: {
    flex: 1,
    height: 16,
    borderRadius: 8,
    overflow: 'hidden',
    marginHorizontal: 8,
  },
  barFill: {
    height: '100%',
    borderRadius: 8,
  },
  scoreText: {
    width: 40,
    textAlign: 'right',
    fontSize: 14,
  },
  jobItem: {
    padding: 16,
    borderWidth: 1,
    borderRadius: 6,
    marginBottom: 12,
    borderColor: '#ddd',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  location: {
    fontSize: 14,
    marginTop: 4,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
    marginVertical: 10,
    marginTop: 30,
    marginHorizontal: 15,
  },
  sfiaButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 16,
  },
  sfiaButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
