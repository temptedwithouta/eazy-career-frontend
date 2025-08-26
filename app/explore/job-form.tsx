import React, { useEffect, useState } from 'react';
import {
  View,
  TextInput,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
} from 'react-native';
import { submitJob } from '../(services)/api';
import Toast from 'react-native-toast-message';
import { Picker } from '@react-native-picker/picker';
import { darkTheme, lightTheme } from '@/theme/color';

type Job = {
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
};

type JobFormProps = {
  mode: 'create' | 'edit';
  job?: Job | null;
  onSubmitSuccess?: () => void;
};

const JobForm: React.FC<JobFormProps> = ({ mode, job, onSubmitSuccess }) => {
  const [id, setid] = useState('');
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [employmentType, setEmploymentType] = useState('');
  const [minSalary, setMinSalary] = useState('');
  const [maxSalary, setMaxSalary] = useState('');
  const [description, setDescription] = useState('');
  const [requirement, setRequirement] = useState('');
  const [status, setStatus] = useState('Open');
  const [AIFL, setAIFL] = useState('1');
  const [DTAN, setDTAN] = useState('1');
  const [CLCO, setCLCO] = useState('1');
  const [SCTY, setSCTY] = useState('1');
  const [PRMG, setPRMG] = useState('1');
  const [ADAP, setADAP] = useState('1');
  const [COMS, setCOMS] = useState('1');
  const [TEAM, setTEAM] = useState('1');
  const [WEBD, setWEBD] = useState('1');
  const [MOBD, setMOBD] = useState('1');

  useEffect(() => {
    if (mode === 'edit' && job) {
      setid(job.id.toString());
      setTitle(job.title);
      setLocation(job.location);
      setEmploymentType(job.employmentType);
      setMinSalary(job.minSalary.toString());
      setMaxSalary(job.maxSalary.toString());
      setDescription(job.description);
      setRequirement(job.requirement);
      setStatus(job.status);
      const scores = job.sfiaScores || {};
      setAIFL(String(scores.AIFL || ''));
      setDTAN(String(scores.DTAN || ''));
      setCLCO(String(scores.CLCO || ''));
      setSCTY(String(scores.SCTY || ''));
      setPRMG(String(scores.PRMG || ''));
      setADAP(String(scores.ADAP || ''));
      setCOMS(String(scores.COMS || ''));
      setTEAM(String(scores.TEAM || ''));
      setWEBD(String(scores.WEBD || ''));
      setMOBD(String(scores.MOBD || ''));

    }
  }, [mode, job]);  

  const handleSubmit = async () => {
    const parsedMinSalary = parseFloat(minSalary);
    const parsedMaxSalary = parseFloat(maxSalary);

    if (
      !title.trim() ||
      !location.trim() ||
      !employmentType.trim() ||
      !minSalary.trim() ||
      !maxSalary.trim() ||
      !description.trim() ||
      !requirement.trim()
    ) {
      // Alert.alert('Error', 'Please fill all fields.');
      Toast.show({
        type: 'error',
        text1: 'Validation Error',
        text2: 'Please fill all fields.',
      });
      return;
    }

    if (isNaN(parsedMinSalary) || isNaN(parsedMaxSalary)) {
      // Alert.alert('Error', 'Salary must be a valid number.');
      Toast.show({
        type: 'error',
        text1: 'Invalid Input',
        text2: 'Salary must be a valid number.',
      });
      return;
    }

    if (Number(maxSalary) <= Number(minSalary)) {
      // Alert.alert('Invalid Salary Range', 'Max salary must be greater than min salary.');
      Toast.show({
        type: 'error',
        text1: 'Invalid Salary Range',
        text2: 'Max salary must be greater than min salary.',
      });
      return;
    }
    
    const sfiaFields = [
      { key: 'AIFL', value: AIFL },
      { key: 'DTAN', value: DTAN },
      { key: 'CLCO', value: CLCO },
      { key: 'SCTY', value: SCTY },
      { key: 'PRMG', value: PRMG },
      { key: 'ADAP', value: ADAP },
      { key: 'COMS', value: COMS },
      { key: 'TEAM', value: TEAM },
      { key: 'WEBD', value: WEBD },
      { key: 'MOBD', value: MOBD },
    ];

    const hasInvalidSfias = sfiaFields.some(({ value }) => {
      const parsed = parseFloat(value);
      return isNaN(parsed) || parsed < 0 || parsed > 5;
    });

    if (hasInvalidSfias) {
      // Alert.alert(
      //   'SFIA Score Error',
      //   'Please enter valid numbers between 1 and 5 for all SFIA fields.'
      // );
      Toast.show({
        type: 'error',
        text1: 'SFIA Score Error',
        text2: 'Please enter valid numbers between 1 and 5 for all SFIA fields.',
      });
      return;
    }
    const payload = {
      title,
      description,
      requirement,
      location,
      minSalary: parsedMinSalary,
      maxSalary: parsedMaxSalary,
      employmentType,
      status,
      sfiaScores: {
        AIFL: parseFloat(AIFL),
        DTAN: parseFloat(DTAN),
        CLCO: parseFloat(CLCO),
        SCTY: parseFloat(SCTY),
        PRMG: parseFloat(PRMG),
        ADAP: parseFloat(ADAP),
        COMS: parseFloat(COMS),
        TEAM: parseFloat(TEAM),
        WEBD: parseFloat(WEBD),
        MOBD: parseFloat(MOBD),
      }
    };
    
  try {
    await submitJob(payload, mode === 'edit' ? 'edit' : 'create', parseInt(id, 10));
    onSubmitSuccess?.();
    Toast.show({ type: 'success', text1: 'Submission success!' });
  } catch (err: any) {
    Toast.show({ type: 'error', text1: 'Submission failed!', text2: err.message });
  }
  };
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? darkTheme : lightTheme;
  return (
  <ScrollView contentContainerStyle={[styles.container, { backgroundColor: theme.background }]}>

    <Text style={[styles.label, { color: theme.text }]}>Job Title</Text>
      <TextInput
        style={[styles.input, { color: theme.text, borderColor: theme.inputBorder, backgroundColor: theme.background }]}
        value={title}
        onChangeText={setTitle}
        placeholder="e.g. Frontend Developer"
        placeholderTextColor={theme.text + '99'}
      />
    <Text style={[styles.label, { color: theme.text }]}>Job Location</Text>
      <TextInput
        style={[styles.input, { color: theme.text, borderColor: theme.inputBorder, backgroundColor: theme.background  }]}
        value={location}
        onChangeText={setLocation}
        placeholder="e.g. Jakarta, Remote"
        placeholderTextColor={theme.text + '99'}
      />
      <Text style={[styles.label, { color: theme.text }]}>Employment Type</Text>
      <View style={[styles.input, { padding: 0, borderColor: theme.inputBorder, backgroundColor: theme.background  }]}>
        <Picker
          selectedValue={employmentType}
          onValueChange={setEmploymentType}
          style={[styles.pickerInner, { color: theme.text }]}
        >
          <Picker.Item label="Select type..." value="" enabled={false} />
          <Picker.Item label="Full-time" value="Full-time" />
          <Picker.Item label="Part-time" value="Part-time" />
          <Picker.Item label="Contract" value="Contract" />
          <Picker.Item label="Internship" value="Internship" />
        </Picker>
      </View>
      <Text style={[styles.label, { color: theme.text }]}>Minimum Salary</Text>
      <TextInput
        style={[styles.input, { color: theme.text, borderColor: theme.inputBorder, backgroundColor: theme.background  }]}
        value={minSalary}
        onChangeText={setMinSalary}
        keyboardType="numeric"
        placeholder="e.g. 5000000"
        placeholderTextColor={theme.text + '99'}
      />

      <Text style={[styles.label, { color: theme.text }]}>Maximum Salary</Text>
      <TextInput
        style={[styles.input, { color: theme.text, borderColor: theme.inputBorder, backgroundColor: theme.background  }]}
        value={maxSalary}
        onChangeText={setMaxSalary}
        keyboardType="numeric"
        placeholder="e.g. 10000000"
        placeholderTextColor={theme.text + '99'}
      />

      <Text style={[styles.label, { color: theme.text }]}>Job Description</Text>
      <TextInput
        style={[styles.input, styles.multiline, { color: theme.text, borderColor: theme.inputBorder, backgroundColor: theme.background  }]}
        value={description}
        onChangeText={setDescription}
        multiline
        placeholder="Describe the job responsibilities..."
        placeholderTextColor={theme.text + '99'}
      />

      <Text style={[styles.label, { color: theme.text }]}>Job Requirements</Text>
      <TextInput
        style={[styles.input, styles.multiline, { color: theme.text, borderColor: theme.inputBorder, backgroundColor: theme.background   }]}
        value={requirement}
        onChangeText={setRequirement}
        multiline
        placeholder="List required qualifications..."
        placeholderTextColor={theme.text + '99'}
      />

      <Text style={[styles.label, { color: theme.text }]}>SFIA Scores</Text>
      <Text style={{ color: theme.text + '99', marginBottom: 10 }}>
        Please enter numbers ranging from 1 to 5 for all SFIA fields.
      </Text>
    <View style={styles.sfiaContainer}>
      <View style={styles.sfiaColumn}>
        <Text style={[styles.label, { backgroundColor: theme.background, color: theme.text}]}>Artificial Inteligence</Text>
        <TextInput
          style={[styles.sfiaInput, { backgroundColor: theme.background, color: theme.text}]}
          value={AIFL}
          onChangeText={setAIFL}
          keyboardType="numeric"
        />

        <Text style={[styles.label, { backgroundColor: theme.background, color: theme.text}]}>Data Analysis</Text>
        <TextInput
          style={[styles.sfiaInput, { backgroundColor: theme.background, color: theme.text}]}
          value={DTAN}
          onChangeText={setDTAN}
          keyboardType="numeric"
        />

        <Text style={[styles.label, { backgroundColor: theme.background, color: theme.text}]}>Cloud Computing</Text>
        <TextInput
          style={[styles.sfiaInput, { backgroundColor: theme.background, color: theme.text}]}
          value={CLCO}
          onChangeText={setCLCO}
          keyboardType="numeric"
        />

        <Text style={[styles.label, { backgroundColor: theme.background, color: theme.text}]}>Cybersecurity</Text>
        <TextInput
          style={[styles.sfiaInput, { backgroundColor: theme.background, color: theme.text}]}
          value={SCTY}
          onChangeText={setSCTY}
          keyboardType="numeric"
        />

        <Text style={[styles.label, { backgroundColor: theme.background, color: theme.text}]}>Project Management</Text>
        <TextInput
          style={[styles.sfiaInput, { backgroundColor: theme.background, color: theme.text}]}
          value={PRMG}
          onChangeText={setPRMG}
          keyboardType="numeric"
        />

      </View>

      <View style={styles.sfiaColumn}>
        <Text style={[styles.label, { backgroundColor: theme.background, color: theme.text}]}>Adaptibility</Text>
        <TextInput
          style={[styles.sfiaInput, { backgroundColor: theme.background, color: theme.text}]}
          value={ADAP}
          onChangeText={setADAP}
          keyboardType="numeric"
        />

        <Text style={[styles.label, { backgroundColor: theme.background, color: theme.text}]}>Communication</Text>
        <TextInput
          style={[styles.sfiaInput, { backgroundColor: theme.background, color: theme.text}]}
          value={COMS}
          onChangeText={setCOMS}
          keyboardType="numeric"
        />

        <Text style={[styles.label, { backgroundColor: theme.background, color: theme.text}]}>Teamwork</Text>
        <TextInput
          style={[styles.sfiaInput, { backgroundColor: theme.background, color: theme.text}]}
          value={TEAM}
          onChangeText={setTEAM}
          keyboardType="numeric"
        />

        <Text style={[styles.label, { backgroundColor: theme.background, color: theme.text}]}>Web Development</Text>
        <TextInput
          style={[styles.sfiaInput, { backgroundColor: theme.background, color: theme.text}]}
          value={WEBD}
          onChangeText={setWEBD}
          keyboardType="numeric"
        />

        <Text style={[styles.label, { backgroundColor: theme.background, color: theme.text}]}>Mobile App Development</Text>
        <TextInput
          style={[styles.sfiaInput, { backgroundColor: theme.background, color: theme.text}]}
          value={MOBD}
          onChangeText={setMOBD}
          keyboardType="numeric"
        />

      </View>
    </View>

    <TouchableOpacity style={styles.button} onPress={handleSubmit}>
      <Text style={styles.buttonText}>
        {mode === 'edit' ? 'Update Job' : 'Post Job'}
      </Text>
    </TouchableOpacity>
    
  </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 40,
    backgroundColor: '#f7f9fc',
  },
  header: {
    fontSize: 22,
    fontWeight: '600',
    marginBottom: 20,
    color: '#1e1e1e',
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#fff',
    padding: 12,
    marginBottom: 15,
    borderRadius: 10,
    borderColor: '#ddd',
    borderWidth: 1,
    fontSize: 16,
  },
  multiline: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  button: {
    backgroundColor: '#007bff',
    paddingVertical: 15,
    borderRadius: 10,
    marginTop: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  buttonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
  backButton: {
    marginBottom: 15,
    padding: 5,
    alignSelf: 'flex-start',
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 6,
    marginTop: 10,
    color: '#333',
  },
  sfiaContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
    marginVertical: 12,
  },
  sfiaLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 5,
    color: '#444',
  },
  sfiaColumn: {
    flex: 1,
  },
  sfiaInput: {
    width: 50,
    height: 40,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    paddingHorizontal: 10,
    marginBottom: 16,
    fontSize: 14,
    backgroundColor: '#fff',
  },
  pickerInner: {
    fontSize: 14,
    color: '#000',
  },
  

});

export default JobForm;
