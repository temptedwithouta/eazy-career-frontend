import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, SafeAreaView, KeyboardAvoidingView, Platform, ScrollView, useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import JobForm from '../explore/job-form';
import { fetchJobById } from '../(services)/api';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { darkTheme, lightTheme } from '@/theme/color';


const EditJob = () => {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [job, setJob] = useState<Job | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  interface Job {
    id: number;
    title: string;
    description: string;
    requirement: string;
    location: string;
    minSalary: number;
    maxSalary: number;
    employmentType: string;
    status: string;
    sfiaScores : {
      AIFL: number;
      DTAN: number;
      CLCO: number;
      SCTY: number;
      PRMG: number;
      ADAP: number;
      COMS: number;
      TEAM: number;
      WEBD: number;
      MOBD: number;
    };
  }

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const jobData = await fetchJobById(id as string);
        setJob(jobData);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchData();
  }, [id]);

  useEffect(() => {
    if (job) {
      // console.log('Updated job data:', job);
    }
  }, [job]);

  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
          <View style={[styles.container, { backgroundColor: theme.background }]}>
            <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
              <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                <Ionicons name="arrow-back" size={24} color={theme.text} />
              </TouchableOpacity>
              <Text style={[styles.title, { color: theme.text }]}>Edit Job</Text>
            </View>

            {loading ? (
              <ActivityIndicator size="large" color={theme.text} style={{ marginTop: 20 }} />
            ) : error ? (
              <Text style={{ color: 'red', padding: 16 }}>{error}</Text>
            ) : job ? (
              <JobForm
                mode="edit"
                job={job}
                onSubmitSuccess={() => router.replace('/(tabs)/explore')}
              />
            ) : null}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomColor: '#eee',
    borderBottomWidth: 1,
  },
  backButton: {
    marginRight: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
});

export default EditJob;
