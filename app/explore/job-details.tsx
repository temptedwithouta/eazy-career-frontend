import Images from '@/constants/Images';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  FlatList,
  ActivityIndicator,
  TextInput,
  ScrollView,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { saveJob, unsaveJob, applyJob, Category, ApplicantData, ApplicationCategory, fetchApplicant } from '../(services)/api';
import React from 'react';
import Toast from 'react-native-toast-message';
import { darkTheme, lightTheme } from '@/theme/color';

const CATEGORIES: ApplicationCategory[] = [ 'Recommended', 'Applied', 'In Review', 'Accepted','Rejected'];


export default function JobDetails() {
  const {
    id,
    title,
    description,
    requirement,
    location,
    minSalary,
    maxSalary,
    employmentType,
    status,
    recruiterName,
    recruiterEmail,
    recruiterPhoneNumber,
    recruiterCompany,
    recruiterPosition,
    isSaved,
    isApplied,
    applyStatus,
    from,
    userRole,
    cat,
  } = useLocalSearchParams();
  
  type Applicant = {
    id: any;
    name: string;
    dateOfBirth: string;
    email: string;
    phoneNumber: string;
    password?: string;
    aboutMe?: string;
    domicile?: string;
    applicationStatus: string,
    sfiaScores: {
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
  };

  const [saved, setSaved] = useState(isSaved === 'true');
  const [selectedTab, setSelectedTab] = useState<'info' | 'applicants'>('info');
  const [loadingApply, setLoadingApply] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<ApplicationCategory>('Applied');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [applicants, setApplicants] = useState<ApplicantData[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [applied, setApplied] = useState(isApplied === 'true');
  const jobId = id as string;
  
  const handleGoBack = () => {
    if (from === 'explore') {
      router.replace('/(tabs)/explore');
    } else {
      router.back();
    }
  };

  const handleToggleSave = async () => {
    const result = saved ? await unsaveJob(id as string) : await saveJob(id as string);
    const action = saved ? 'Unsaving' : 'Saving';
    Toast.show({ type: 'info', text1: `${action} job...` });
  
    if (result.success) {
      const successAction = saved ? 'Unsave' : 'Save';
      Toast.show({ type: 'success', text1:  `${successAction} successful!` });
      setSaved(!saved);
      } else {
        const failAction = saved ? 'Unsave' : 'Save';
        Toast.show({ type: 'error', text1: `${failAction} failed!`});
      }
  };

  const handleSearchChange = (text: string) => {
    setPage(1);
    setSearchQuery(text);
  };

  const handleApply = async () => {
    setLoadingApply(true);
    const result = await applyJob(id);
    Toast.show({ type: 'info', text1: 'Application being processed' });
    
    if (result.success) {
      Toast.show({ type: 'success', text1: 'Application submitted!' });
      setApplied(true);
    } else {
      Toast.show({ type: 'error', text1: 'Application failed!', text2: result.error });
    }
    setLoadingApply(false);
  };

  useEffect(() => {
    if (userRole === 'Recruiter') {
      const loadApplicants = async () => {
      setLoading(true);
      const { applicants, totalPages } = await fetchApplicant(jobId, selectedCategory, searchQuery, page);
      setApplicants(applicants);
      setTotalPages(totalPages);
      setLoading(false);
    };
    loadApplicants();
    }
  }, [jobId, selectedCategory, searchQuery, page]);

  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.container, { backgroundColor: theme.background }]}>

      <View style={[styles.headerRow, { backgroundColor: theme.background }]}>
        <TouchableOpacity onPress={handleGoBack} style={[styles.backButton, { backgroundColor: theme.background }]}>
          <Ionicons name="arrow-back" size={20} color={theme.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: theme.text }]}>Job Details</Text>
      </View>

      <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
        <View style={[styles.jobCard, { backgroundColor: theme.background }]}>
          <Image source={Images.ezcareer} style={[styles.jobLogo, { backgroundColor: theme.background }]} />
          <View style={[styles.jobContent, { backgroundColor: theme.background }]}>
            <View style={[styles.jobDetails, { backgroundColor: theme.background }]}>
              <Text style={[styles.jobTitle, { color: theme.text }]} numberOfLines={1} ellipsizeMode="tail">
                {title}
              </Text>
              <Text style={[styles.companyName, { color: theme.text }]}>{recruiterCompany}</Text>
            </View>
            {userRole === 'Candidate' && (
              <TouchableOpacity onPress={handleToggleSave}>
                <Ionicons
                  name={saved ? 'bookmark' : 'bookmark-outline'}
                  size={24}
                  color={theme.button}
                />
              </TouchableOpacity>
            )}
          </View>
        </View>

        

        {userRole === 'Recruiter' && (
          <>
            <View style={{ backgroundColor: theme.background, flexDirection: 'row', marginTop: 12 }}>
              <TouchableOpacity
                style={[
                  styles.tabButton,
                  {
                    backgroundColor: selectedTab === 'info' ? theme.background : theme.inputBorder,
                    borderBottomColor: selectedTab === 'info' ? theme.button : 'transparent',
                  },
                ]}
                onPress={() => setSelectedTab('info')}
              >
                <Text
                  style={[
                    styles.tabText,
                    { color: selectedTab === 'info' ? theme.button : theme.text + '99' },
                  ]}
                >
                  Job Info
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.tabButton,
                  {
                    backgroundColor: selectedTab === 'applicants' ? theme.background : theme.inputBorder,
                    borderBottomColor: selectedTab === 'applicants' ? theme.button : 'transparent',
                  },
                ]}
                onPress={() => setSelectedTab('applicants')}
              >
                <Text
                  style={[
                    styles.tabText,
                    { color: selectedTab === 'applicants' ? theme.button : theme.text + '99' },
                  ]}
                >
                  Applicants
                </Text>
              </TouchableOpacity>
            </View>


            {selectedTab === 'info' && (
              <View style={{ paddingHorizontal: 5, paddingTop: 12 }}>
                <View style={styles.section}>
                  <Text style={[styles.label, { color: theme.text }]}>Location</Text>
                  <Text style={[styles.text, { color: theme.text }]}>{location}</Text>
                </View>

                <View style={styles.section}>
                  <Text style={[styles.label, { color: theme.text }]}>Employment Type</Text>
                  <Text style={[styles.text, { color: theme.text }]}>{employmentType}</Text>
                </View>

                <View style={styles.section}>
                  <Text style={[styles.label, { color: theme.text }]}>Salary</Text>
                  <Text style={[styles.text, { color: theme.text }]}>
                    IDR {Number(minSalary).toLocaleString()} - {Number(maxSalary).toLocaleString()}
                  </Text>
                </View>

                <View style={styles.section}>
                  <Text style={[styles.label, { color: theme.text }]}>Description</Text>
                  <Text style={[styles.text, { color: theme.text }]}>{description}</Text>
                </View>

                <View style={styles.section}>
                  <Text style={[styles.label, { color: theme.text }]}>Requirements</Text>
                  <Text style={[styles.text, { color: theme.text }]}>{requirement}</Text>
                </View>

                <TouchableOpacity
                  style={[styles.applyButton, { backgroundColor: theme.button }]}
                  onPress={() =>
                    router.push({
                      pathname: '/explore/edit-job',
                      params: { id },
                    })
                  }
                >
                  <Text style={styles.applyText}>Edit Job</Text>
                </TouchableOpacity>
              </View>
            )}
            {selectedTab === 'applicants' && (
              <>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.categoryScrollContainer}
                >
                  {CATEGORIES.map((cat) => {
                    const isSelected = selectedCategory === cat;

                    return (
                      <TouchableOpacity
                        key={cat}
                        style={[
                          styles.categoryButton,
                          {
                            backgroundColor: isSelected ? theme.background : theme.inputBorder,
                            borderBottomColor: isSelected ? theme.button : 'transparent',
                          },
                        ]}
                        onPress={() => {
                          setSelectedCategory(cat);
                          setPage(1);
                        }}
                      >
                        <Text
                          style={[
                            styles.categoryText,
                            { color: isSelected ? theme.button : theme.text + '99' },
                          ]}
                        >
                          {cat}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>


                <TextInput
                  style={[
                    styles.searchInput,
                    {
                      borderColor: theme.inputBorder,
                      color: theme.text,
                    },
                  ]}
                  placeholder="Search"
                  placeholderTextColor={theme.text + '99'}
                  value={searchQuery}
                  onChangeText={handleSearchChange}
                />

                {loading ? (
                  <ActivityIndicator size="large" color={theme.button} />
                ) : (
                  <FlatList
                    data={applicants}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={({ item }) => (
                      <TouchableOpacity
                        style={[styles.jobContainer, { backgroundColor: theme.background }]}
                        onPress={() =>
                          router.push({
                            pathname: '/explore/applicant-detail',
                            params: {
                              jobId: id.toString(),
                              id: item.id.toString(),
                              name: item.name,
                              email: item.email,
                              dateOfBirth: item.dateOfBirth,
                              phoneNumber: item.phoneNumber,
                              portofolio: item.portofolio,
                              aboutMe: item.aboutMe,
                              domicile: item.domicile,
                              applicationStatus: item.applicationStatus,
                            },
                          })
                        }
                      >
                        <Image source={Images.kecil} style={styles.jobImage} />
                        <View style={styles.jobInfo}>
                          <Text style={[styles.jobTitle, { color: theme.text }]}>{item.name}</Text>
                          <Text style={[styles.jobDetails, { color: theme.text }]}>{item.email}</Text>
                          <Text style={[styles.jobDetails, { color: theme.text }]}>Phone: {item.phoneNumber}</Text>
                          <Text style={[styles.jobDetails, { color: theme.text }]}>Status: {item.applicationStatus}</Text>
                        </View>
                      </TouchableOpacity>
                    )}
                    ListEmptyComponent={
                      <Text style={[styles.noJobs, { color: theme.text + '99' }]}>No applicant found.</Text>
                    }
                  />
                )}

                <View style={styles.paginationContainer}>
                  <TouchableOpacity
                    onPress={() => setPage((p) => Math.max(p - 1, 1))}
                    disabled={page === 1}
                    style={[
                      styles.pageButton,
                      page === 1 && styles.disabled,
                      { backgroundColor: page === 1 ? theme.inputBorder : theme.button },
                    ]}
                  >
                    <Text style={styles.pageButtonText}>Previous</Text>
                  </TouchableOpacity>

                  <Text style={[styles.pageInfo, { color: theme.text }]}>
                    Page {page} of {totalPages}
                  </Text>

                  <TouchableOpacity
                    onPress={() => setPage((p) => Math.min(p + 1, totalPages))}
                    disabled={page === totalPages}
                    style={[
                      styles.pageButton,
                      page === totalPages && styles.disabled,
                      { backgroundColor: page === totalPages ? theme.inputBorder : theme.button },
                    ]}
                  >
                    <Text style={styles.pageButtonText}>Next</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </>
        )}


        {userRole === 'Candidate' && (
          <>
            <View style={styles.section}>
              <Text style={[styles.label, { color: theme.text }]}>Location</Text>
              <Text style={[styles.text, { color: theme.text }]}>{location}</Text>
            </View>

            <View style={styles.section}>
              <Text style={[styles.label, { color: theme.text }]}>Employment Type</Text>
              <Text style={[styles.text, { color: theme.text }]}>{employmentType}</Text>
            </View>

            <View style={styles.section}>
              <Text style={[styles.label, { color: theme.text }]}>Salary</Text>
              <Text style={[styles.text, { color: theme.text }]}>
                IDR {Number(minSalary).toLocaleString()} - {Number(maxSalary).toLocaleString()}
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={[styles.label, { color: theme.text }]}>Description</Text>
              <Text style={[styles.text, { color: theme.text }]}>{description}</Text>
            </View>

            <View style={styles.section}>
              <Text style={[styles.label, { color: theme.text }]}>Requirements</Text>
              <Text style={[styles.text, { color: theme.text }]}>{requirement}</Text>
            </View>

            {!applied && cat !== 'Applied' ? (
              <TouchableOpacity
                style={[styles.applyButton, { backgroundColor: theme.button }]}
                onPress={handleApply}
                disabled={loadingApply}
              >
                {loadingApply ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.applyText}>Apply Now</Text>
                )}
              </TouchableOpacity>
            ) : (
              <View>
                <View style={[styles.jobCard, { backgroundColor: theme.inputBorder }]}>
                  <Image source={Images.kecil} style={[styles.jobLogo, { backgroundColor: theme.inputBorder }]} />
                  <View style={styles.jobDetails}>
                    <Text style={[styles.jobTitle, { color: theme.text }]}>{recruiterName}</Text>
                    <Text style={[styles.companyName, { color: theme.text }]}>{recruiterPosition}</Text>
                    <Text style={[styles.companyName, { color: theme.text }]}>{recruiterEmail}</Text>
                    <Text style={[styles.companyName, { color: theme.text }]}>{recruiterPhoneNumber}</Text>
                  </View>
                </View>
                <View style={[styles.statusContainer, { backgroundColor: theme.inputBorder }]}>
                  <Text style={[styles.statusLabel, { color: theme.button }]}>Application Status</Text>
                  <Text style={[styles.statusText, { color: theme.text }]}>
                    {applyStatus ?? 'Waiting for recruiter response'}
                  </Text>
                </View>
                <View style={[styles.applyButton, { backgroundColor: theme.button }]}>
                  <Text style={styles.applyText}>Applied</Text>
                </View>
              </View>
            )}
          </>
        )}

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
    flex: 1,
    backgroundColor: '#fff',
  },
  scroll: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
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
    color: '#333',
  },
  companyName: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  section: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#444',
    marginBottom: 4,
  },
  text: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
  },
  applyButton: {
    backgroundColor: '#007bff',
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 24,
    alignItems: 'center',
  },
  applyText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  statusContainer: {
    padding: 16,
    backgroundColor: '#f8f8f8',
    borderRadius: 8,
  },
  statusLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007bff',
    marginBottom: 4,
  },
  statusText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    backgroundColor: '#eee',
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    backgroundColor: '#fff',
    borderBottomColor: '#007bff',
  },
  tabText: {
    fontWeight: '600',
    color: '#007bff',
  },
  applicantCard: {
    padding: 16,
    marginVertical: 8,
    backgroundColor: '#f1f1f1',
    borderRadius: 10,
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
  jobImage: {
    width: 60,
    height: 60,
    borderRadius: 10,
  },
  jobInfo: {
    flex: 1, 
    marginLeft: 12,
  },
  jobCompany: {
    fontSize: 14,
    color: '#666',
  },
  
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8, 
    marginTop: 12,
    marginBottom: 12,
  },
  categoryScrollContainer: {
    paddingVertical: 8,
    paddingHorizontal: 4,
  },

  categoryButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#eee',
    borderRadius: 8,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
    marginRight: 8,
  },

  activeCategoryButton: {
    backgroundColor: '#fff',
    borderBottomColor: '#007bff',
  },

  categoryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007bff',
  },

  underline: {
    marginTop: 4,
    height: 2,
    width: '100%',
    backgroundColor: '#007bff',
    borderRadius: 1,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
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
});
