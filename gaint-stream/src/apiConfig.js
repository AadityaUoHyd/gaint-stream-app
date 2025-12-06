import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000';

// Create axios instance with cookie support
export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Important for cookie-based authentication
  headers: {
    'Content-Type': 'application/json'
  }
});

export const API_ENDPOINTS = {
  video: {
    base: `${API_BASE_URL}/api`,
    getAll: `${API_BASE_URL}/api/allVideo`,
    getById: (id) => `${API_BASE_URL}/api/getVideoById/${id}`,
    incrementViews: (id) => `${API_BASE_URL}/api/incrementViews/${id}`,
    like: (id) => `${API_BASE_URL}/api/like/${id}`,
    dislike: (id) => `${API_BASE_URL}/api/dislike/${id}`,
    delete: (id) => `${API_BASE_URL}/api/${id}`
  },
  allVideo: `${API_BASE_URL}/api/allVideo`,
  getVideoById: (id) => `${API_BASE_URL}/api/getVideoById/${id}`,
  incrementViews: (id) => `${API_BASE_URL}/api/incrementViews/${id}`,
  comment: {
    get: (id) => `${API_BASE_URL}/commentApi/comment/${id}`,
    post: `${API_BASE_URL}/commentApi/comment`
  },
  auth: {
    base: `${API_BASE_URL}/auth`,
    login: `${API_BASE_URL}/auth/login`,
    logout: `${API_BASE_URL}/auth/logout`,
    signup: `${API_BASE_URL}/auth/signUp`,
    getProfile: `${API_BASE_URL}/auth/profile`,
    getUserById: (id) => `${API_BASE_URL}/auth/user/${id}`,
    uploadProfile: `${API_BASE_URL}/auth/upload-profile`
  },
  user: {
    getVideos: (id) => `${API_BASE_URL}/api/${id}/channel`,
    getByUserName: (userName) => `${API_BASE_URL}/auth/@${userName}`,
    subscribe: (channelId) => `${API_BASE_URL}/auth/subscribe/${channelId}`,
    toggleWatchLater: `${API_BASE_URL}/auth/toggle-watch-later`,
    getWatchLater: (userId) => `${API_BASE_URL}/auth/watch-later/${userId}`
  },
  notifications: {
    getNotifications: (userId) => `${API_BASE_URL}/notifications/user/${userId}`,
    getUnreadCount: (userId) => `${API_BASE_URL}/notifications/unread-count/${userId}`,
    markAsRead: (userId) => `${API_BASE_URL}/notifications/mark-read/${userId}`
  }
};

export default API_BASE_URL;
