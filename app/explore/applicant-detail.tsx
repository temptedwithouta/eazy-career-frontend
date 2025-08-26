import { View, Text, TouchableOpacity, StyleSheet, Image, ScrollView, useColorScheme } from 'react-native';
import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Images from '@/constants/Images';
import { updateApplicantStatus } from '../(services)/api';
import Toast from 'react-native-toast-message';
import { darkTheme, lightTheme } from '@/theme/color';

export default function ApplicantDetail() {
  const {
    jobId,
    id,
    name,
    email,
    dateOfBirth,
    phoneNumber,
    portofolio,
    aboutMe,
    domicile,
    applicationStatus
  } = useLocalSearchParams();

  const rawDate = `${dateOfBirth}`;
  const date = new Date(rawDate);
  const formattedDate = date.toISOString().split("T")[0]; 

  const handleUpdateStatus = async (newStatus: string) => {
    try {
      await updateApplicantStatus({
        jobId: Number(jobId),
        applicantId: Number(id),
        applicationStatus: newStatus,
      });
      Toast.show({ type: 'success', text1:  `Status updated to ${newStatus}` });
      router.back();
    } catch (error) {
      Toast.show({ type: 'error', text1: 'Failed to update status'});
    }
  };
  
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.background }}>
      <View style={[styles.headerRow, { backgroundColor: theme.background }]}>
        <TouchableOpacity onPress={() => router.back()} style={[styles.backButton, { backgroundColor: theme.background }]}>
          <Ionicons name="arrow-back" size={20} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.text }]}>Applicant Details</Text>
      </View>

      <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
        <View style={[styles.jobCard, { backgroundColor: theme.inputBorder }]}>
          <Image source={Images.kecil} style={[styles.jobLogo, { backgroundColor: theme.inputBorder }]} />
          <View style={styles.jobContent}>
            <Text style={[styles.jobTitle, { color: theme.text }]}>{name}</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.detailsContainer}>
          <Text style={[styles.label, { color: theme.text }]}>Email</Text>
          <Text style={[styles.value, { color: theme.text }]}>{email}</Text>

          <Text style={[styles.label, { color: theme.text }]}>Date of Birth</Text>
          <Text style={[styles.value, { color: theme.text }]}>{formattedDate}</Text>

          <Text style={[styles.label, { color: theme.text }]}>Phone Number</Text>
          <Text style={[styles.value, { color: theme.text }]}>{phoneNumber}</Text>

          <Text style={[styles.label, { color: theme.text }]}>Domicile</Text>
          <Text style={[styles.value, { color: theme.text }]}>{domicile}</Text>

          <Text style={[styles.label, { color: theme.text }]}>Portfolio</Text>
          <Text style={[styles.value, { color: theme.text }]}>{portofolio}</Text>

          <Text style={[styles.label, { color: theme.text }]}>About Me</Text>
          <Text style={[styles.value, { color: theme.text }]}>{aboutMe}</Text>

          <Text style={[styles.label, { color: theme.text }]}>Application Status</Text>
          <Text style={[styles.value, { fontWeight: 'bold', color: theme.text }]}>
            {applicationStatus}
          </Text>
        </ScrollView>

        <View style={{ marginTop: 20 }}>
          {applicationStatus === 'Applied' && (
            <TouchableOpacity
              style={[styles.button, { backgroundColor: theme.button }]}
              onPress={() => handleUpdateStatus('In Review')}
            >
              <Text style={styles.buttonText}>Process</Text>
            </TouchableOpacity>
          )}

          {applicationStatus === 'In Review' && (
            <>
              <TouchableOpacity
                style={[styles.button, { backgroundColor: theme.button }]}
                onPress={() => handleUpdateStatus('Accepted')}
              >
                <Text style={styles.buttonText}>Accept</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, { backgroundColor: '#f55' }]}
                onPress={() => handleUpdateStatus('Rejected')}
              >
                <Text style={styles.buttonText}>Reject</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </SafeAreaView>
  );

}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 5,
    backgroundColor: '#fff',
  },
  backButton: {
    padding: 10,
    backgroundColor: '#f1f1f1',
    borderRadius: 20,
    marginRight: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  jobCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    marginVertical: 12,
  },
  jobContent: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  jobLogo: {
    width: 60,
    height: 60,
    marginRight: 16,
    borderRadius: 10,
    backgroundColor: '#ddd',
  },
  jobDetails: {
    fontSize: 14,
    color: '#777',
    marginTop: 1,
  },
  jobTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
  },
  companyName: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  detailsContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  label: {
    fontSize: 14,
    color: '#888',
    marginTop: 12,
  },
  value: {
    fontSize: 16,
    color: '#333',
    marginTop: 2,
  },
  updateButton: {
    marginTop: 20,
    backgroundColor: '#007bff',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  updateButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  button: {
    backgroundColor: '#007bff',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
