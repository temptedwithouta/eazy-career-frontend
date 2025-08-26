import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Image,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { useThemeColors } from '../../hooks/useThemeColor';
import { registerUser, updateSfiaScores } from '../(services)/api';
import Slider from '@react-native-community/slider';
import React from 'react';
import Toast from 'react-native-toast-message';
import { Ionicons } from '@expo/vector-icons';
import Images from '@/constants/Images';

const sfiaAssessment = [
  {
    id: 'AIFL',
    name: 'Artificial Intelligence',
    questions: [
      "I understand the fundamentals of machine learning and AI algorithms.",
      "I can apply AI tools to solve real-world problems.",
      "I stay updated with the latest AI trends and technologies.",
    ],
  },
  {
    id: 'DTAN',
    name: 'Data Analysis',
    questions: [
      "I can interpret complex datasets to derive meaningful insights.",
      "I am proficient in statistical tools or languages (e.g., Python, R, Excel).",
      "I can communicate data findings clearly through visualizations or reports.",
    ],
  },
  {
    id: 'CLCO',
    name: 'Cloud Computing',
    questions: [
      "I can deploy or manage applications using cloud platforms like AWS, Azure, or GCP.",
      "I understand cloud service models (IaaS, PaaS, SaaS).",
      "I can monitor, secure, and optimize cloud-based resources.",
    ],
  },
  {
    id: 'SCTY',
    name: 'Cybersecurity',
    questions: [
      "I understand and follow best practices in system and data security.",
      "I am aware of current cybersecurity threats and mitigation techniques.",
      "I’ve worked with security tools (firewalls, encryption, IAM, etc.).",
    ],
  },
  {
    id: 'PRMG',
    name: 'Project Management',
    questions: [
      "I can manage scope, timelines, and resources in a project.",
      "I am familiar with Agile, Scrum, or other project frameworks.",
      "I communicate and coordinate effectively across teams and stakeholders.",
    ],
  },
  {
    id: 'ADAP',
    name: 'Adaptability',
    questions: [
      "I can quickly learn and adapt to new tools, systems, or workflows.",
      "I stay resilient and focused during periods of change or ambiguity.",
      "I actively seek feedback and act on it to improve performance.",
    ],
  },
  {
    id: 'COMS',
    name: 'Communication',
    questions: [
      "I can clearly express ideas in both written and verbal formats.",
      "I actively listen to others and adjust my communication based on the audience.",
      "I am comfortable presenting or explaining technical ideas to non-technical people.",
    ],
  },
  {
    id: 'TEAM',
    name: 'Teamwork',
    questions: [
      "I contribute constructively in group projects or team settings.",
      "I support team members and foster a positive work environment.",
      "I collaborate effectively, even across remote or cross-functional teams.",
    ],
  },
  {
    id: 'WEBD',
    name: 'Web Development',
    questions: [
      "I can build responsive web interfaces using HTML, CSS, and JavaScript.",
      "I understand web frameworks and libraries (e.g., React, Vue, Next.js).",
      "I can work with REST APIs and handle client-server data exchange.",
    ],
  },
  {
    id: 'MOBD',
    name: 'Mobile App Development',
    questions: [
      "I can develop or maintain apps using tools like React Native, Flutter, or native platforms.",
      "I understand mobile UX/UI principles and performance optimization.",
      "I can debug and deploy mobile applications on iOS or Android.",
    ],
  },
];

export default function RegisterStep2() {
  const router = useRouter();
  const theme = useThemeColors();
  const {
    email, name, phoneNumber, dateOfBirth, password, role, isUpdate,
  } = useLocalSearchParams();


  const isUpdateMode = isUpdate === 'true';

  const [company, setCompany] = useState('');
  const [position, setPosition] = useState('');
  const [sfiaAnswers, setSfiaAnswers] = useState<{
    [skillId: string]: { scores: number[]; confidence: number };
  }>({});

  const updateAnswer = (skillId: string, index: number, value: number) => {
    setSfiaAnswers(prev => {
      const current = prev[skillId]?.scores || [3, 3, 3];
      const updated = [...current];
      updated[index] = value;
      return {
        ...prev,
        [skillId]: {
          scores: updated,
          confidence: prev[skillId]?.confidence || 3,
        },
      };
    });
  };

  const updateConfidence = (skillId: string, value: number) => {
    setSfiaAnswers(prev => ({
      ...prev,
      [skillId]: {
        scores: prev[skillId]?.scores || [3, 3, 3],
        confidence: value,
      },
    }));
  };

  const handleSubmit = async () => {
    const sfiaScores = Object.entries(sfiaAnswers).reduce((acc, [skillId, data]) => {
      const weights = [1, 1.2, 1.5];
      const totalWeight = weights.reduce((a, b) => a + b, 0);
      const weightedSum = data.scores.reduce((sum, score, i) => sum + score * weights[i], 0);
      const weightedAvg = weightedSum / totalWeight;
      const confidenceFactor = 0.6 + (data.confidence - 1) * 0.1;
      const finalScore = parseFloat((weightedAvg * confidenceFactor).toFixed(2));
      acc[skillId] = finalScore;
      return acc;
    }, {} as Record<string, number>);

    if (isUpdateMode) {
      Toast.show({ type: 'info', text1: 'Updating SFIA scores...' });
      try {
        await updateSfiaScores(sfiaScores);
        Toast.show({ type: 'success', text1: 'SFIA scores updated!' });
        router.replace('/(tabs)/role');
      } catch (err: any) {
        Toast.show({ type: 'error', text1: 'Update failed', text2: err.message });
      }
    } else {
      const payload = {
        email: String(email),
        name: String(name),
        phoneNumber: String(phoneNumber),
        dateOfBirth: String(dateOfBirth),
        password: String(password),
        role: role as 'Candidate' | 'Recruiter',
        company: role === 'Recruiter' ? company : undefined,
        position: role === 'Recruiter' ? position : undefined,
        sfiaScores: role === 'Candidate' ? sfiaScores : undefined,
      };

      Toast.show({ type: 'info', text1: 'Registering...' });

      try {
        const res = await registerUser(payload);
        Toast.show({
          type: 'success',
          text1: 'Registered successfully!',
          text2: 'Redirecting to OTP screen...',
        });
        router.push({
          pathname: '/(auth)/otp',
          params: {
            email: email,
            expectedOtp: res.otp,
            name: res.name,
            role: res.role,
          },
        });
      } catch (err: any) {
        Toast.show({
          type: 'error',
          text1: 'Registration failed',
          text2: err.message || 'Error occurred',
        });
      }
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1 }}
    >
      <ScrollView
        style={{ backgroundColor: theme.background }}
        contentContainerStyle={styles.scrollContent}
      >
        {role === 'Candidate' && isUpdateMode &&(
          <View>
            <TouchableOpacity onPress={() => router.replace('/(tabs)/role')}>
              <Ionicons name="arrow-back" size={20} color="#000" />
            </TouchableOpacity>
          </View>
        )}
        <View style={{ alignItems: 'center', marginTop: 40 }}>
                  <Image
                    source={Images.ezcareerLogo}
                    style={{ width: 100, height: 100, marginBottom: 20 }}
                    resizeMode="contain"
                  />
                </View>
        <Text style={[styles.title, { color: theme.text }]}>EazyCareer</Text>
        <Text style={[styles.subtitle, { color: theme.text }]}>
          {isUpdateMode
            ? 'Update Your Skills'
            : role === 'Recruiter'
              ? 'Recruiter Info'
              : 'Candidate Assessment'}
        </Text>

        {role === 'Recruiter' && !isUpdateMode ? (
          <>
            <TextInput
              placeholder="Company"
              placeholderTextColor={theme.inputBorder}
              style={[styles.input, { borderColor: theme.inputBorder, color: theme.text }]}
              value={company}
              onChangeText={setCompany}
            />
            <TextInput
              placeholder="Position"
              placeholderTextColor={theme.inputBorder}
              style={[styles.input, { borderColor: theme.inputBorder, color: theme.text }]}
              value={position}
              onChangeText={setPosition}
            />
          </>
        ) : (
          <>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>SFIA Skill Assessment</Text>

            {sfiaAssessment.map(skill => (
              <View key={skill.id} style={{ marginBottom: 32 }}>
                <Text style={[styles.skillName, { color: theme.text }]}>{skill.name}</Text>

                {skill.questions.map((q, i) => (
                  <View key={i} style={{ marginVertical: 12 }}>
                    <Text style={{ color: theme.text, marginBottom: 8 }}>{q}</Text>
                    <Slider
                      minimumValue={1}
                      maximumValue={5}
                      step={1}
                      value={sfiaAnswers[skill.id]?.scores?.[i] || 3}
                      onValueChange={val => updateAnswer(skill.id, i, val)}
                      minimumTrackTintColor={theme.link}
                      maximumTrackTintColor={theme.inputBorder}
                      thumbTintColor={theme.text}
                    />
                    <Text style={{ color: theme.text, textAlign: 'right' }}>
                      Selected: {sfiaAnswers[skill.id]?.scores?.[i] || 3}
                    </Text>
                  </View>
                ))}

                <Text style={{ marginTop: 8, marginBottom: 4, color: theme.text }}>
                  How confident are your answers on the topic {skill.name}?
                </Text>
                <Slider
                  minimumValue={1}
                  maximumValue={5}
                  step={1}
                  value={sfiaAnswers[skill.id]?.confidence || 3}
                  onValueChange={val => updateConfidence(skill.id, val)}
                  minimumTrackTintColor={theme.link}
                  maximumTrackTintColor={theme.inputBorder}
                  thumbTintColor={theme.text}
                />
                <Text style={{ color: theme.text, textAlign: 'right' }}>
                  Confidence: {sfiaAnswers[skill.id]?.confidence || 3}
                </Text>
              </View>
            ))}
          </>
        )}

        <Button
          title={isUpdateMode ? 'Update' : 'Sign Up'}
          onPress={handleSubmit}
          color={theme.button}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    paddingBottom: 60,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 20,
    textAlign: 'center',
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 12,
  },
  skillName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderRadius: 6,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
  },

});
