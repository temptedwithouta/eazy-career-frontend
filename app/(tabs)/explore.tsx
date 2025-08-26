import Images from '@/constants/Images';
import { router, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  Image,
  SafeAreaView,
  Alert,
  useColorScheme,
  ScrollView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getUserProfile, fetchJobs, Category, JobItem, } from '../(services)/api';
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

const CATEGORIES: Category[] = ['Explore', 'Recommended', 'Saved', 'Applied'];

export default function App() {
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;
  const [user, setUser] = useState<UserProfile | null>(null);
  const [role, setRole] = useState<'Candidate' | 'Recruiter' | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<Category>('Explore');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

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

  useEffect(() => {
    const loadJobs = async () => {
      setLoading(true);
      const { jobs, totalPages } = await fetchJobs(selectedCategory, searchQuery, page);
      setJobs(jobs);
      setTotalPages(totalPages);
      setLoading(false);
    };
    loadJobs();
  }, [selectedCategory, searchQuery, page]);

  const handleSearchChange = (text: string) => {
    setPage(1);
    setSearchQuery(text);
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
  <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      
      {/* {role === "Candidate" && (
        <>
          <View style={styles.headerRow}>
            <Text style={[styles.title, { color: theme.text }]}>Explore Jobs</Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryScrollContainer}
          >
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                onPress={() => {
                  setSelectedCategory(cat);
                  setPage(1);
                }}
                activeOpacity={0.8}
                style={[
                  styles.categoryButtonScroll,
                  selectedCategory === cat && styles.activeCategoryButtonScroll,
                  { backgroundColor: theme.background },
                ]}
              >
                <Text style={[styles.categoryText, { color: theme.link }]}>{cat}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <FlatList
            data={CATEGORIES}
            horizontal
            keyExtractor={(item) => item}
            contentContainerStyle={[styles.categoryScrollContainer, { alignItems: 'center', height: 40 }]}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => { setSelectedCategory(item); setPage(1); }}
                activeOpacity={0.8}
                style={[
                  styles.categoryButtonScroll,
                  selectedCategory === item && styles.activeCategoryButtonScroll,
                  { backgroundColor: theme.background },
                ]}
              >
                <Text style={[styles.categoryText, { color: theme.link }]}>{item}</Text>
              </TouchableOpacity>
            )}
            showsHorizontalScrollIndicator={false}
          />
        </>
      )} */}
      {role === "Candidate" && (
        <>
          <View style={styles.headerRow}>
            <Text style={[styles.title, { color: theme.text }]}>Explore Jobs</Text>
          </View>

          {/* ✅ Wrap tab + search bar together */}
          <View style={styles.searchSection}>
            <FlatList
              data={CATEGORIES}
              horizontal
              keyExtractor={(item) => item}
              contentContainerStyle={[styles.categoryScrollContainer, { alignItems: 'center', height: 40 }]}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => { setSelectedCategory(item); setPage(1); }}
                  activeOpacity={0.8}
                  style={[
                    styles.categoryButtonScroll,
                    selectedCategory === item && styles.activeCategoryButtonScroll,
                    { backgroundColor: theme.background },
                  ]}
                >
                  <Text style={[styles.categoryText, { color: theme.link }]}>{item}</Text>
                </TouchableOpacity>
              )}
              showsHorizontalScrollIndicator={false}
            />

            <TextInput
              style={[
                styles.searchInput,
                {
                  backgroundColor: colorScheme === 'dark' ? '#1e1e1e' : '#fff',
                  color: theme.text,
                  borderColor: theme.inputBorder,
                },
              ]}
              placeholder="Search"
              placeholderTextColor={theme.inputBorder}
              value={searchQuery}
              onChangeText={handleSearchChange}
            />
          </View>
        </>
      )}

      {/* {role === "Recruiter" && (
        <>
          <View style={styles.headerRow}>
            <View>
              <Text style={[styles.titleRecruiter, { color: theme.text }]}>{user?.company}</Text>
              <Text style={[styles.subtitle, { color: theme.text }]}>Posted Jobs</Text>
            </View>
            <TouchableOpacity onPress={() => router.push("/explore/post-job")} style={{ padding: 8 }}>
              <Ionicons name="add" size={30} color={theme.link} />
            </TouchableOpacity>
          </View>
        </>
      )} */}
      {role === "Recruiter" && (
        <>
          {/* ✅ Tighter wrapper for header and search */}
          <View style={styles.searchSection}>
            <View style={styles.headerRow}>
              <View>
                <Text style={[styles.titleRecruiter, { color: theme.text }]}>{user?.company}</Text>
                <Text style={[styles.subtitle, { color: theme.text }]}>Posted Jobs</Text>
              </View>
              <TouchableOpacity onPress={() => router.push("/explore/post-job")} style={{ padding: 8 }}>
                <Ionicons name="add" size={30} color={theme.link} />
              </TouchableOpacity>
            </View>

            <TextInput
              style={[
                styles.searchInput,
                {
                  backgroundColor: colorScheme === 'dark' ? '#1e1e1e' : '#fff',
                  color: theme.text,
                  borderColor: theme.inputBorder,
                },
              ]}
              placeholder="Search"
              placeholderTextColor={theme.inputBorder}
              value={searchQuery}
              onChangeText={handleSearchChange}
            />
          </View>
        </>
      )}


      {/* <TextInput
        style={[
          styles.searchInput,
          {
            backgroundColor: colorScheme === 'dark' ? '#1e1e1e' : '#fff',
            color: theme.text,
            borderColor: theme.inputBorder,
          },
        ]}
        placeholder="Search"
        placeholderTextColor={theme.inputBorder}
        value={searchQuery}
        onChangeText={handleSearchChange}
      /> */}

      <View style={{ flex: 1 }}>
        {loading ? (
          <ActivityIndicator size="large" color={theme.button} />
        ) : (
          <FlatList
            data={jobs}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.jobContainer,
                  { backgroundColor: colorScheme === 'dark' ? '#1e1e1e' : '#f8f8f8' },
                ]}
                onPress={() =>
                  router.push({
                    pathname: "/explore/job-details",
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
                      sfiaScore: JSON.stringify(item.sfiaScores),
                      from: "explore",
                      userRole: role,
                      cat: selectedCategory,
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
            ListEmptyComponent={<Text style={[styles.noJobs, { color: theme.inputBorder }]}>No jobs found.</Text>}
          />
        )}

        <View style={styles.paginationContainer}>
        <TouchableOpacity
          onPress={() => setPage((p) => Math.max(p - 1, 1))}
          disabled={page === 1}
          style={[
            styles.pageButton,
            { backgroundColor: page === 1 ? theme.inputBorder : theme.button },
          ]}
        >
          <Text style={[styles.pageButtonText, { color: '#fff' }]}>Previous</Text>
        </TouchableOpacity>

        <Text style={[styles.pageInfo, { color: theme.text }]}>
          Page {page} of {totalPages}
        </Text>

        <TouchableOpacity
          onPress={() => setPage((p) => Math.min(p + 1, totalPages))}
          disabled={page === totalPages}
          style={[
            styles.pageButton,
            { backgroundColor: page === totalPages ? theme.inputBorder : theme.button },
          ]}
        >
          <Text style={[styles.pageButtonText, { color: '#fff' }]}>Next</Text>
        </TouchableOpacity>
      </View>
      </View>

      

      
    </View>
  </SafeAreaView>
);


}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: {
    padding: 20,
    flex: 1,
  },
  title: {
    fontSize: 24, 
    fontWeight: 'bold',
  },
  titleRecruiter: {
    fontSize: 24, 
    fontWeight: 'bold',
    marginBottom: 15,
  },
  activeCategoryButton: {
    backgroundColor: '#fff',
    borderBottomColor: '#007bff',
  },
  categoryText: {
    fontWeight: '600',
    fontSize: 14,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
    marginTop: 4,
  },
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  pageButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#007bff',
    borderRadius: 6,
  },
  disabled: {
    backgroundColor: '#fff',
  },
  pageButtonText: {
    color: '#fff'
  },
  pageInfo: {
    fontSize: 16 
  },
  noJobs: {
    textAlign: 'center',
    marginTop: 20,
    color: '#888',
  },
  jobContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
    padding: 12,
    backgroundColor: '#f8f8f8',
    borderRadius: 10,
    justifyContent: 'space-between',
  },
  jobCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    marginVertical: 12,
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
    color: '#666',
  },
  jobDetails: {
    fontSize: 12,
    color: '#777',
    marginTop: 2,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 10,
    marginBottom: 16
  },
  subtitle: {
    fontSize: 16,
    marginTop: -15
  },
  categoryScrollContainer: {
    paddingLeft: 8,
    paddingRight: 8,
    paddingBottom: 0,
    marginBottom: 4,
  },

  categoryButtonScroll: {
    paddingVertical: 8,
    height: 36,               // fixed, not minHeight
    justifyContent: 'center', // centres text vertically
    paddingHorizontal: 16,
    marginRight: 10,
    borderRadius: 8,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
    minHeight: 36,
  },
  searchSection: {
    marginBottom: 8, // Controls gap before job list
  },
  activeCategoryButtonScroll: {
    borderBottomColor: '#007bff',
  },
});
