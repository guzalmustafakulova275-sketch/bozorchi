const API_URL = 'http://localhost:5000/api/v1';

const getToken = () => localStorage.getItem('token');

const fetchAPI = async (endpoint, options = {}) => {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  try {
    const response = await fetch(`${API_URL}${endpoint}`, { ...options, headers });
    const data = await response.json();
    return { ok: response.ok, status: response.status, data };
  } catch (error) {
    console.error('API Error:', error);
    return { ok: false, data: { message: 'Network Error' } };
  }
};

// Refreshes user profile from server so shopId is always up to date
const refreshUserProfile = async () => {
  if (!getToken()) return;
  const { ok, data } = await fetchAPI('/auth/profile');
  if (ok && data.success) {
    const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
    const updatedUser = { ...currentUser, ...data.data, role: data.data.role?.name || currentUser.role };
    localStorage.setItem('user', JSON.stringify(updatedUser));
  }
};
