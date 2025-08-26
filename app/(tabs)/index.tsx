import { Alert, FlatList, Image, ImageBackground, SafeAreaView, StyleSheet, Text, TouchableOpacity, useColorScheme, View } from 'react-native';
import { Link, router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import Images from '@/constants/Images';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { getUserProfile, fetchJobs, JobItem } from '../(services)/api'; 
import AsyncStorage from '@react-native-async-storage/async-storage';
import { darkTheme, lightTheme } from '@/theme/color';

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

export default function HomeScreen() {
  const [role, setRole] = useState<'Candidate' | 'Recruiter' | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;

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

//   useEffect(() => {
//   const fetchProfile = async () => {
//     try {
//       const token = await AsyncStorage.getItem('token');
//       if (!token) {
//         console.warn('🔐 Token not yet ready. Retrying in 300ms...');
//         setTimeout(fetchProfile, 300); // Retry after short delay
//         return;
//       }

//       const profile = await getUserProfile();
//       setUser(profile);
//       if (profile && profile.company) {
//         setRole('Recruiter');
//       } else {
//         setRole('Candidate');
//       }
//     } catch (err) {
//       console.error('Failed to fetch profile:', err);
//     }
//   };

//   fetchProfile();
// }, []);

//   useEffect(() => {
//   const loadJobsSafely = async () => {
//     const token = await AsyncStorage.getItem('token');
//     if (!token) {
//       console.warn('🔐 Token not ready for fetchJobs, retrying in 300ms...');
//       setTimeout(loadJobsSafely, 300); // retry
//       return;
//     }
//     setLoading(true);
//     try {
//       const { jobs: fetchedJobs } = await fetchJobs('Explore', '', 1);
//       setJobs(fetchedJobs);
//     } catch (error) {
//       console.error('Failed to fetch jobs:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   loadJobsSafely();
// }, []);

  const fetchProfile = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        console.warn('🔐 Token not yet ready. Retrying in 10ms...');
        setTimeout(fetchProfile, 10);
        return;
      }
      // console.log('🚀 Token used to fetch profile:', token);

      const profile = await getUserProfile();
      setUser(profile);
      if (profile?.company) {
        setRole('Recruiter');
      } else {
        setRole('Candidate');
      }
    } catch (err) {
      console.error('Failed to fetch profile:', err);
    }
  };
    const loadJobsSafely = async () => {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        console.warn('🔐 Token not ready for fetchJobs, retrying in 300ms...');
        setTimeout(loadJobsSafely, 50); 
        return;
      }
      // console.log('🚀 Token used to fetch profile:', token);
      setLoading(true);
      try {
        const { jobs: fetchedJobs } = await fetchJobs('Explore', '', 1);
        setJobs(fetchedJobs);
      } catch (error) {
        console.error('❌ Failed to fetch jobs:', error);
      } finally {
        setLoading(false);
      }
    };

  useEffect(() => {
    fetchProfile();
    
    loadJobsSafely();
  }, []);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={{ flex: 1 }}>
        <View>
          <View style={styles.profileSection}>
            <View style={styles.profileInfo}>
              <Image source={Images.ezcareer} style={styles.profileIcon} />
              <Text>
                <Text style={[styles.helloText, { color: theme.text }]}>Hello,</Text>{"\n"}
                <Text style={[styles.nameText, { color: theme.text }]}>{user?.name} 👋</Text>
              </Text>
            </View>
            <TouchableOpacity onPress={handleLogout}>
              <Ionicons name="log-out-outline" size={30} color={theme.text} />
            </TouchableOpacity>
          </View>

          <View style={styles.card}>
            <ImageBackground source={Images.office} style={styles.cardImage}>
              <Text style={styles.imageText}>"The Future of Work Is Here: Are You Ready?"</Text>
              <Link href="./extras/article" asChild>
                <TouchableOpacity style={styles.button}>
                  <Text style={[styles.buttonText, { color: colorScheme === 'dark' ? "#000000" : theme.text}]}>Read More</Text>
                </TouchableOpacity>
              </Link>
            </ImageBackground>
          </View>

          <View style={styles.titleContainer}>
            <Text style={[styles.title, { color: theme.text }]}>
              {role === 'Candidate' ? 'Latest Jobs' : 'Posted Jobs'}
            </Text>
            <Link href="/(tabs)/explore" style={[styles.link, { color: theme.text }]}>See All</Link>
          </View>
        </View>

        <View style={{ flex: 1 }}>
          {loading ? (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
              <Image source={Images.ezcareer} style={{ width: 80, height: 80, marginBottom: 16 }} />
              <Text style={{ color: theme.text }}>Loading jobs...</Text>
            </View>
          ) : (
            <FlatList
              data={jobs}
              keyExtractor={(item) => item.id.toString()}
              ListEmptyComponent={
                <View style={{ alignItems: 'center', marginTop: 32 }}>
                  <Text style={{ color: theme.text + '99' }}>No jobs found.</Text>
                </View>
              }
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.jobContainer,
                    { backgroundColor: colorScheme === 'dark' ? '#1e1e1e' : '#f8f8f8' },
                  ]}
                  onPress={() =>
                    router.push({
                      pathname: '/explore/job-details',
                      params: {
                        id: item.id.toString(),
                        title: item.title,
                        description: item.description,
                        requirement: item.requirement,
                        location: item.location,
                        minSalary: item.minSalary,
                        maxSalary: item.maxSalary,
                        employmentType: item.employmentType,
                        status: item.status,
                        recruiterName: item.recruiterName,
                        recruiterEmail: item.recruiterEmail,
                        recruiterPhoneNumber: item.recruiterPhoneNumber,
                        recruiterCompany: item.recruiterCompany,
                        recruiterPosition: item.recruiterPosition,
                        isSaved: item.isSaved,
                        isApplied: item.isApplied,
                        applyStatus: item.applicationStatus,
                        from: 'index',
                        userRole: role,
                        cat: 'Explore',
                      },
                    })
                  }
                >
                  <Image source={Images.ezcareer} style={styles.jobImage} />
                  <View style={styles.jobInfo}>
                    <Text style={[styles.jobTitle, { color: theme.text }]}>{item.title}</Text>
                    {item.recruiterCompany && (
                      <Text style={[styles.jobCompany, { color: theme.text }]}>{item.recruiterCompany}</Text>
                    )}
                    <Text style={[styles.jobDetails, { color: theme.text }]}>{item.location}</Text>
                    <Text style={[styles.jobDetails, { color: theme.text }]}>{item.employmentType}</Text>
                  </View>
                </TouchableOpacity>
              )}
            />
          )}
        </View>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  profileSection: {
    marginTop: 30,
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
    justifyContent: 'space-between',
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
  },
  profileIcon: {
    width: 50,
    height: 50,
    borderRadius: 20,
    marginRight: 10,
  },
  helloText: {
    fontSize: 16,
    fontWeight: '400',
  },
  nameText: {
    fontSize: 18,
    fontWeight: '600',
  },
  titleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginVertical: 12,
  },
  link: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  card: {
    width: '100%',
    height: 200,
    borderRadius: 10,
    alignItems: 'center',
    flexDirection: 'row',
    overflow: 'hidden',
  },
  cardImage: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: 10,
    paddingBottom: 10,
    height: 200,
  },
  imageText: {
    color: '#fff',
    fontSize: 30,
    fontWeight: 'bold',
    marginBottom: 8,
    position: 'absolute',
    top: 25,
    left: 15,
    right: 140,
    textShadowColor: 'rgb(0, 0, 0)',
    textShadowRadius: 6,
  },
  button: {
    backgroundColor: '#ffffffcc',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignSelf: 'flex-start',
    bottom: 15,
  },
  buttonText: {
    fontWeight: '600',
    fontSize: 14,
  },
  jobContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
    padding: 12,
    borderRadius: 10,
    justifyContent: 'space-between',
  },
  jobImage: {
    width: 60,
    height: 60,
    borderRadius: 10,
  },
  jobInfo: {
    flex: 1,
    marginLeft: 12,
  },
  jobTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  jobCompany: {
    fontSize: 14,
  },
  jobDetails: {
    fontSize: 12,
    marginTop: 2,
  },
});
