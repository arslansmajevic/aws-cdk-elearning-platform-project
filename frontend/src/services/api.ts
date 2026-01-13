const API_BASE_URL = process.env.REACT_APP_API_URL;

// ==================== TOKEN MANAGEMENT ====================
const getIdToken = () => localStorage.getItem('idToken');
const getAccessToken = () => localStorage.getItem('accessToken');
const getRefreshToken = () => localStorage.getItem('refreshToken');

const setTokens = (idToken: string, accessToken: string, refreshToken: string) => {
  localStorage.setItem('idToken', idToken);
  localStorage.setItem('accessToken', accessToken);
  localStorage.setItem('refreshToken', refreshToken);
};

const clearTokens = () => {
  localStorage.removeItem('idToken');
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('userId');
  localStorage.removeItem('userEmail');
  localStorage.removeItem('userGivenName');
  localStorage.removeItem('userFamilyName');
};

export const setUserId = (userId: string) => {
  localStorage.setItem('userId', userId);
};

export const getUserId = () => {
  return localStorage.getItem('userId');
};

export const getUserEmail = () => {
  return localStorage.getItem('userEmail');
};

// ==================== USER INFO MANAGEMENT ====================

export const setUserInfo = (givenName: string, familyName: string, email: string) => {
  localStorage.setItem('userGivenName', givenName);
  localStorage.setItem('userFamilyName', familyName);
  localStorage.setItem('userEmail', email);
};

export const getUserGivenName = () => {
  return localStorage.getItem('userGivenName') || '';
};

export const getUserFamilyName = () => {
  return localStorage.getItem('userFamilyName') || '';
};

export const getUserFullName = () => {
  const firstName = getUserGivenName();
  const lastName = getUserFamilyName();
  return `${firstName} ${lastName}`.trim();
};

// Helper to decode JWT and extract user info
const decodeJWT = (token: string) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('Error decoding JWT:', error);
    return null;
  }
};

export interface SolutionAttempt {
  userAnswer: string;
  correctAnswer?: string;
  exerciseId: string;
  correct: boolean;
  entityType: string;
  type: string;
  userId: string;
  exerciseRef: string;
  timestamp: string;
}

export interface ExerciseDetails extends Exercise {
  solutionAttempts?: SolutionAttempt[];
}

export const fetchExerciseDetails = async (userId: string, exerciseId: string): Promise<ExerciseDetails> => {
  const cleanExerciseId = exerciseId.replace('EXERCISE#', '');

  const response = await makeAuthenticatedRequest(
    `${API_BASE_URL}/exercise?userId=${encodeURIComponent(userId)}&exerciseId=${encodeURIComponent(cleanExerciseId)}`
  );

  if (!response.ok) {
    throw new Error('Failed to fetch exercise details');
  }

  return response.json();
};

// ==================== AUTH ENDPOINTS ====================

export interface RegisterData {
  email: string;
  password: string;
  givenName: string;
  familyName: string;
}

export interface LoginResponse {
  IdToken: string;
  AccessToken: string;
  RefreshToken: string;
  ExpiresIn: number;
  TokenType: string;
}

export const register = async (data: RegisterData) => {
  const response = await fetch(`${API_BASE_URL}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });

  const result = await response.json();

  if (!response.ok) {
    const errorMessage = result.error || result.message || 'Registration failed';
    throw new Error(errorMessage);
  }

  return result;
};
export const login = async (email: string, password: string): Promise<LoginResponse> => {
  const response = await fetch(`${API_BASE_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || error.error || 'Login failed');
  }

  const data: LoginResponse = await response.json();

  if (data.IdToken) {
    setTokens(data.IdToken, data.AccessToken, data.RefreshToken);

    // Decode JWT to get user info
    const decoded = decodeJWT(data.IdToken);
    if (decoded) {
      const givenName = decoded.given_name || '';
      const familyName = decoded.family_name || '';
      setUserInfo(givenName, familyName, email);
    }
  }

  return data;
};

export const refreshToken = async () => {
  const refresh = getRefreshToken();

  if (!refresh) {
    throw new Error('No refresh token available');
  }

  const response = await fetch(`${API_BASE_URL}/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken: refresh })
  });

  if (!response.ok) {
    throw new Error('Token refresh failed');
  }

  const data: LoginResponse = await response.json();

  if (data.IdToken) {
    setTokens(data.IdToken, data.AccessToken, refresh);
  }

  return data;
};

export const logout = () => {
  clearTokens();
};

// ==================== PROTECTED API CALLS ====================

const makeAuthenticatedRequest = async (url: string, options: RequestInit = {}) => {
  const idToken = getIdToken();

  if (!idToken) {
    throw new Error('No authentication token available');
  }

  const response = await fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      'Authorization': idToken,
    },
  });

  // If 401, try to refresh token once
  if (response.status === 401) {
    try {
      await refreshToken();
      const newIdToken = getIdToken();

      // Retry with new token
      const retryResponse = await fetch(url, {
        ...options,
        headers: {
          ...options.headers,
          'Authorization': newIdToken!,
        },
      });

      return retryResponse;
    } catch (error) {
      // Refresh failed, logout user
      logout();
      window.location.href = '/login';
      throw new Error('Session expired, please login again');
    }
  }

  return response;
};

// ==================== EXERCISE ENDPOINTS ====================

export interface Exercise {
  exerciseId: string;
  problem: string;
  type: 'addition' | 'multiplication' | 'derivative';
  quizId: string;
  solved: boolean;
  userId: string;
  createdAt: string;
  solution?: string;
  solvedAt?: string;
}

export interface ExercisesResponse {
  count: number;
  exercises: Exercise[];
}

export const fetchExercises = async (userId: string): Promise<ExercisesResponse> => {
  const response = await makeAuthenticatedRequest(
    `${API_BASE_URL}/exercise?userId=${encodeURIComponent(userId)}`
  );

  if (!response.ok) {
    throw new Error('Failed to fetch exercises');
  }

  return response.json();
};

export const submitSolution = async (
  userId: string,
  exerciseId: string,
  userAnswer: string,
  exerciseType: string
) => {
  // Remove "EXERCISE#" prefix from exerciseId
  const cleanExerciseId = exerciseId.replace('EXERCISE#', '');

  const response = await makeAuthenticatedRequest(
    `${API_BASE_URL}/solution?exerciseId=${encodeURIComponent(cleanExerciseId)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId,
        userAnswer,
        exerciseType,
      }),
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to submit solution');
  }

  return response.json();
};

// ==================== PROFILE/QUIZ ENDPOINTS ====================

export interface Quiz {
  quizId: string;
  exerciseType: 'addition' | 'multiplication' | 'derivative';
  exerciseIds: string[];
  score: number;
  finished: boolean;
  lastAnsweredQuestion: number;
  lastAnsweredAt?: string;
}

export const fetchProfile = async (userId: string): Promise<Quiz[]> => {
  const response = await makeAuthenticatedRequest(
    `${API_BASE_URL}/profile?userId=${encodeURIComponent(userId)}`
  );

  if (!response.ok) {
    throw new Error('Failed to fetch profile');
  }

  return response.json();
};


// ==================== USER MANAGEMENT ====================

export const fetchUsers = async () => {
  const response = await makeAuthenticatedRequest(`${API_BASE_URL}/users`);

  if (!response.ok) {
    throw new Error('Failed to fetch users');
  }

  return response.json();
};

// ==================== HELPER FUNCTIONS ====================

export const isAuthenticated = () => {
  return !!getIdToken();
};

export const getQuizDisplayName = (type: string): string => {
  const names: Record<string, string> = {
    addition: 'Addition Quiz',
    multiplication: 'Multiplication Quiz',
    derivative: 'Derivative Quiz',
  };
  return names[type] || type;
};

export const getQuizProgress = (quiz: Quiz): string => {
  return `${quiz.lastAnsweredQuestion}/${quiz.exerciseIds.length}`;
};

export const getQuizPercentage = (quiz: Quiz): number => {
  if (quiz.exerciseIds.length === 0) return 0;
  return Math.round((quiz.lastAnsweredQuestion / quiz.exerciseIds.length) * 100);
};

// ==================== USER IMAGE MANAGEMENT ====================

export const uploadProfileImage = async (userId: string, imageBase64: string) => {
  const response = await makeAuthenticatedRequest(
    `${API_BASE_URL}/image?userId=${encodeURIComponent(userId)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: imageBase64 }) 
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'Failed to upload image');
  }

  return response.json();
};

export const getProfileImage = async (userId: string): Promise<string | null> => {
  try {
    const response = await makeAuthenticatedRequest(
      `${API_BASE_URL}/image?userId=${encodeURIComponent(userId)}`,
      { method: 'GET' }
    );

    if (response.status === 404) {
      return null;
    }

    if (!response.ok) {
      throw new Error('Failed to fetch profile image');
    }

    const data = await response.json();
    return data.imageUrl; 
  } catch (error) {
    console.error('Error fetching profile image:', error);
    return null;
  }
};
