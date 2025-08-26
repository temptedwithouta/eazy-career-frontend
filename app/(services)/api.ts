import AsyncStorage from "@react-native-async-storage/async-storage";

export interface OTPResponse {
  success: boolean;
  code: string;
  message: string;
}

export interface VerifyResponse {
  success: boolean;
  token?: string;
  email: string;
  message: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  email: string;
  otp: string;
  name: string;
  role: string;
  token: string;
}

export interface RegisterPayload {
  email: string;
  name: string;
  phoneNumber: string;
  dateOfBirth: string;
  password: string;
  role: 'Candidate' | 'Recruiter';
  company?: string;
  position?: string;
  sfiaScores?: Record<string, number>;
}

export interface RegisterResponse {
  success: boolean;
  phoneNumber: string;
  otp: string;
  name: string;
  role: string;
  email: string;
}

export interface UserProfile {
  role?: 'Candidate' | 'Recruiter';
  name: string;
  dateOfBirth: string;
  email?: string; //temporary disable
  password?: string;
  phoneNumber: string;
  position?: string;
  company?: string;
}

const BASE_URL = 'https://eazy-career-service.temptedwithouta.cloud/api/v1';

// LOGIN USER
export async function loginUser(data: LoginPayload): Promise<LoginResponse> {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    if (res.status === 401) {
      throw new Error('Email or password is incorrect');
    }

    let errorMessage = 'Login failed';
    try {
      const errorBody = await res.json();
      errorMessage = errorBody.message || errorMessage;
    } catch (_) {
      // ignore parse error
    }
    throw new Error(errorMessage);
  }

  const result = await res.json();

  const newToken = result.data?.token;
  if (newToken) {
    const token = await AsyncStorage.getItem('token');
    if (token) {
      await AsyncStorage.removeItem('token');
    }
    await AsyncStorage.setItem('token', newToken ?? '');
  } else {
    throw new Error('Token not found in response');
  }

  return result;
}


// REGISTER USER
export async function registerUser(data: RegisterPayload): Promise<RegisterResponse> {
  console.log(data);

  const res = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  const result = await res.json();

  if (!res.ok) {
    console.log(res);
    throw new Error(result.message || 'Register failed');
    
  }

  const token = result.data?.token;
  if (token) {
    await AsyncStorage.removeItem('token'); 
    await AsyncStorage.setItem('token', token);
  } else {
    throw new Error('Token not found in response');
  }

  return result;

}

// VERIFY OTP
export async function verifyOtp(data: { email: string; otp: string }): Promise<{token: string}> {
  const existingToken = await AsyncStorage.getItem('token');
  
  const res = await fetch(`${BASE_URL}/auth/verify-otp`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': existingToken ?? ''
    },
    body: JSON.stringify(data),
  });

  if (existingToken) {
    await AsyncStorage.removeItem('token');
  }
  const text = await res.text();

  let json: any = {};
  try {
    json = text ? JSON.parse(text) : {};
  } catch (e) {
    throw new Error('Invalid JSON response from server');
  }

  if (!res.ok || !json.data?.token) {
    throw new Error('OTP verification failed or token missing');
  }

  await AsyncStorage.setItem('token', json.data?.token);

  return { token: json.data?.token };
}

//RESEND OTP
export async function resendOtp(email: string | string[]) {
  const existingToken = await AsyncStorage.getItem('token');
  const res = await fetch(`${BASE_URL}/auth/send-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': existingToken ?? '' },
    body: JSON.stringify({ email }),
  });

  if (res.status === 204 || res.status === 200) {
    return { message: 'OTP sent successfully' };
  }

  let result;
  try {
    result = await res.json();
  } catch (err) {
    throw new Error('Unexpected server response');
  }

  if (!res.ok) {
    throw new Error(result.message || 'Failed to resend OTP');
  }

  return result;
}

export async function getUserProfile(): Promise<UserProfile> {
  const token = await AsyncStorage.getItem('token');

  const res = await fetch(`${BASE_URL}/user`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': token ?? '',
    },
  });

  const text = await res.text();

  if (!res.ok) {
    try {
      const err = text ? JSON.parse(text) : {};
      throw new Error(err.message || 'Failed to fetch profile');
    } catch {
      throw new Error('Failed to fetch profile (invalid JSON)');
    }
  }

  try {
    const result = text ? JSON.parse(text) : {};
    return result.data?.user ?? {};
  } catch (err) {
    console.error("Failed to parse profile JSON:", err);
    throw new Error('Invalid profile response format');
  }
}



export async function updateUserProfile(profile: UserProfile) {
  const token = await AsyncStorage.getItem('token');

  const res = await fetch(`${BASE_URL}/user`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': token ?? '',
    },
    body: JSON.stringify(profile),
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.message || 'Failed to update profile');
  }

  return await res.status;
}


export async function getSfiaScores(): Promise<Record<string, number>> {
  const token = await AsyncStorage.getItem('token');
  const res = await fetch(`${BASE_URL}/user/sfiaScore`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': token ?? '',
    },
  });

  if (!res.ok) {
    throw new Error('Failed to fetch SFIA scores');
  }

  const result = await res.json();
  return result.data.sfiaScores;
}

// // UPDATE SFIA SCORES
export async function updateSfiaScores(sfiaScores: Record<string, number>) {
  const token = await AsyncStorage.getItem('token');
  const res = await fetch(`${BASE_URL}/user/sfiaScore`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': token ?? '',
    },
    body: JSON.stringify({ sfiaScores }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(errText || 'Failed to update SFIA scores');
  }

  return { success: true };
}

export type Category = 'Explore' | 'Recommended' | 'Saved' | 'Applied';

export interface JobItem {
  id: number;
  title: string;
  description: string;
  requirement: string;
  location: string;
  minSalary: number;
  maxSalary: number;
  employmentType: string;
  status: string;
  recruiterName: string;
  recruiterEmail: string;
  recruiterPhoneNumber: string;
  recruiterCompany: string;
  recruiterPosition: string;
  isSaved: string;
  isApplied: string;
  applicationStatus: string;
  isRecommended: string;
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

const buildUrl = (category: Category, page: number, query: string) => {
  let baseUrl = `${BASE_URL}/job?page=${page}`;

  if (category === 'Saved') {
    baseUrl += '&saved=true';
  } else if (category === 'Applied') {
    baseUrl += '&applied=true';
  } else if (category === 'Recommended') {
    baseUrl += '&recommended=true';
  }
  if (query && query.trim() !== '') {
    baseUrl += `&search=${encodeURIComponent(query.trim())}`;
  }
  return baseUrl;
};

export const fetchJobs = async (
  category: Category,
  query: string,
  page: number
): Promise<{ jobs: JobItem[]; totalPages: number }> => {
  try {
    const token = await AsyncStorage.getItem('token');
    const url = buildUrl(category, page, query);
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `${token}`,
      },
    });

    const text = await response.text();

    if (!response.ok) {
      try {
        const err = text ? JSON.parse(text) : {};
        throw new Error(err.message || 'Failed to fetch jobs');
      } catch {
        throw new Error('Failed to fetch jobs (invalid JSON)');
      }
    }

    const data = text ? JSON.parse(text) : {};
    return {
      jobs: data.data?.jobs ?? [],
      totalPages: data.page?.totalPage ?? 1,
    };
  } catch (error) {
    console.error('Failed to fetch jobs:', error);
    return {
      jobs: [],
      totalPages: 1,
    };
  }
};



export const fetchJobById = async (id: string) => {
  try {
    const token = await AsyncStorage.getItem('token');
    const response = await fetch(`${BASE_URL}/job/${id}`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `${token}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch job data');
    }

    const res = await response.json();
    return res.data.job;

  } catch (error: any) {
    throw new Error(error.message || 'An unexpected error occurred');
  }
};

export type JobPayload = {
  title: string;
  description: string;
  requirement: string;
  location: string;
  minSalary: number;
  maxSalary: number;
  employmentType: string;
  status: string;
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

export async function submitJob(payload: JobPayload, mode: 'create' | 'edit', id?: number): Promise<void> {
  const endpoint = `${BASE_URL}/job`;
  const method = mode === 'edit' ? 'PUT' : 'POST';
  const token = await AsyncStorage.getItem('token');
  const finalPayload = mode === 'edit'
    ? { ...payload, id }
    : payload;
  const response = await fetch(endpoint, {
    method,
    headers: {
      'Authorization': `${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(finalPayload),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error(errorText);
    throw new Error(errorText || 'Failed to submit job');
  }
}

export const saveJob = async (jobId: string) => {
  try {
    const token = await AsyncStorage.getItem('token');
    if (!token) {
      console.error('No token found');
      return { success: false };
    }
    const numericJobId = Number(jobId);
    const payload = { jobId: numericJobId };

    const response = await fetch(`${BASE_URL}/job/save`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `${token}`,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      console.error('Failed to save job');
      return { success: false };
    }
    return { success: true };
  } catch (error) {
    console.error('Error saving job:', error);
    return { success: false };
  }
};

export const unsaveJob = async (jobId: string) => {
  try {
    const token = await AsyncStorage.getItem('token');
    if (!token) {
      console.error('No token found');
      return { success: false };
    }

    const numericJobId = Number(jobId);
    const payload = { jobId: numericJobId };

    const response = await fetch(`${BASE_URL}/job/unsave`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `${token}`,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Failed to unsave job. Response:', errorText);
      return { success: false };
    }

    return { success: true };
  } catch (error) {
    console.error('Error unsaving job:', error);
    return { success: false };
  }
};

export const applyJob = async (jobId: any): Promise<{ success: boolean; error?: string }> => {
  try {
    const token = await AsyncStorage.getItem('token')
    const response = await fetch(`${BASE_URL}/job/${jobId}/apply`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `${token}`
       },
    });

    if (response.ok) {
      return { success: true };
    } else {
      return { success: false, error: 'Failed to apply for the job.' };
    }
  } catch (error) {
    return { success: false, error: 'Network error occurred.' };
  }
};

export type ApplicationCategory = 'Recommended' |'Applied' | 'In Review' | 'Accepted' | 'Rejected';

export interface ApplicantData {
  id: number;
  name: string;
  email: string;
  dateOfBirth: string;
  phoneNumber: string;
  portofolio: string;
  aboutMe: string;
  domicile: string;
  applicationStatus: string;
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

const buildAppUrl = (id: string, category: ApplicationCategory, page: number, query: string) => {
  let baseUrl = `${BASE_URL}/job-application?jobId=${id}&page=${page}`;

  if (query && query.trim() !== '') {
    baseUrl += `&search=${encodeURIComponent(query.trim())}`;
  }
  if (category === 'Applied') {
    baseUrl += '&applicationStatus=Applied';
  } else if (category === 'In Review') {
    baseUrl += '&applicationStatus=In Review';
  } else if (category === 'Accepted') {
    baseUrl += '&applicationStatus=Accepted';
  } else if (category === 'Rejected') {
    baseUrl += '&applicationStatus=Rejected';
  } else if (category === 'Recommended') {
    baseUrl += '&recommended=true';
  }
  return baseUrl;
};

export const fetchApplicant = async (
  id: string,
  category: ApplicationCategory,
  query: string,
  page: number
): Promise<{ applicants: ApplicantData[]; totalPages: number }> => {
  try {
    const token = await AsyncStorage.getItem('token');
    const url = buildAppUrl(id,category, page, query);
    const response = await fetch(
      url,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `${token}`,
        },
      }
    );

    const data = await response.json();

    return {
      applicants: data.data.applicants,
      totalPages: data.page.totalPage,
    };
  } catch (error) {
    console.error('Failed to fetch applicant:', error);
    return {
      applicants: [],
      totalPages: 0,
    };
  }
};

export const updateApplicantStatus = async ({
  jobId,
  applicantId,
  applicationStatus,
}: {
  jobId: number;
  applicantId: number;
  applicationStatus: string;
}) => {
  try {
    const token = await AsyncStorage.getItem('token');
    const payload = { jobId, applicantId, applicationStatus };
    const response = await fetch(`${BASE_URL}/job-application`, {
      method: 'PUT',
      headers: {
        'Authorization': `${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      let errorMessage = 'Failed to update status';
      try {
        const errorJson = JSON.parse(errorText);
        errorMessage = errorJson?.message || errorMessage;
      } catch {
      }
      throw new Error(errorMessage);
    }

    const successText = await response.text();
    return successText ? JSON.parse(successText) : { success: true };
  } catch (error) {
    console.error('Error updating applicant status:', error);
    throw error;
  }
};