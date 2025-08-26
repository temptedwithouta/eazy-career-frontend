import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import RoleBasedDisplayPage from '@/components/RoleBasedDisplayPage';
import { getUserProfile, getSfiaScores } from '../(services)/api';
import { useThemeColors } from '@/hooks/useThemeColor';

export default function RoleTab() {
  const theme = useThemeColors();
  const [role, setRole] = useState<'Candidate' | 'Recruiter' | null>(null);
  const [sfiaScores, setSfiaScores] = useState<Record<string, number> | null>(null);
  const [loading, setLoading] = useState(true);

  const postedJobs = [
    { id: '1', title: 'Frontend Engineer', location: 'Jakarta' },
    { id: '2', title: 'Backend Engineer', location: 'Bandung' },
  ];

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const profile = await getUserProfile();
        if (profile && profile.company) {
          setRole('Recruiter');
          setLoading(false);
        } else {
          setRole('Candidate');
        }
      } catch (err) {
        console.error('Failed to fetch profile:', err);
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  useEffect(() => {
    if (role === 'Candidate') {
      const fetchScores = async () => {
        try {
          const scores = await getSfiaScores();
          setSfiaScores(scores);
        } catch (error) {
          console.error('Failed to fetch SFIA scores:', error);
        } finally {
          setLoading(false);
        }
      };
      fetchScores();
    }
  }, [role]);

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.link} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <RoleBasedDisplayPage
        role={role}
        sfiaScores={sfiaScores ?? []}
        postedJobs={postedJobs}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
