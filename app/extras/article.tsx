import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import Images from '@/constants/Images';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ArticleScreen() {
  const navigation = useNavigation();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>

        <View style={styles.imageContainer}>
          <Image source={Images.workStock} style={styles.headerImage} />
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#000" />
          </TouchableOpacity>
        </View>

        <View style={styles.contentWrapper}>
          <Text style={styles.title}>The Future of Work is Here: Are You Ready?</Text>

          <Text style={styles.body}>
            Technology is rapidly transforming the way we work. From automation to remote collaboration,
            companies across the globe are reimagining how teams operate. As artificial intelligence and
            digital platforms continue to evolve, they’re reshaping not only job roles but also the
            expectations employees and employers have of each other.
          </Text>

          <Text style={styles.body}>
            Remote and hybrid work models have become the new norm, bringing flexibility and autonomy to
            the workforce. However, this shift also introduces new challenges: maintaining productivity,
            fostering company culture, and ensuring work-life balance. To thrive in this environment,
            organizations must invest in tools and policies that empower employees wherever they are.
          </Text>

          <Text style={styles.body}>
            For individuals, the key to staying relevant lies in continuous learning. As certain tasks become
            automated, the demand for soft skills—like creativity, emotional intelligence, and adaptability—
            is rising. Professionals need to embrace lifelong learning to navigate the evolving job landscape
            and take advantage of emerging opportunities.
          </Text>

          <Text style={styles.body}>
            Employers, on the other hand, are challenged to rethink how they attract and retain talent.
            Purpose-driven work, flexible schedules, and growth opportunities are increasingly valued by
            today’s workforce. Businesses that adapt to these expectations are more likely to succeed in
            building resilient and engaged teams.
          </Text>

          <Text style={styles.body}>
            The future of work isn't a distant concept—it's unfolding now. Whether you're an employee or
            an employer, preparing for this shift means staying informed, being open to change, and
            embracing innovation. Are you ready to shape the future, or will you be left behind?
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  imageContainer: {
    position: 'relative',
  },
  headerImage: {
    width: '100%',
    height: 220,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  backButton: {
    position: 'absolute',
    top: 20,
    left: 20,
    backgroundColor: '#ffffffcc',
    padding: 8,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  contentWrapper: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#111',
  },
  body: {
    fontSize: 16,
    lineHeight: 26,
    color: '#444',
    marginBottom: 18,
    textAlign: 'justify',
  },
});
