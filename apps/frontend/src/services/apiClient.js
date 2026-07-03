/**
 * Shared Axios API Client
 *
 * Single HTTP client for all authenticated API requests.
 * Token management is centralized here; domain services import `api`.
 * 
 * SECURITY NOTE: Currently, the system is not enforcing authentication at the gateway layer.
 * A future phase will enforce JWT validation at the Kong Gateway and the Backend.
 * Do NOT assume backend routes are secure just because the frontend hides them.
 */

import axios from 'axios';
import API_BASE_URL from '../config/api.js';
import { userManager } from '../auth/oidcService.js';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to dynamically inject the token from Keycloak
api.interceptors.request.use(async (config) => {
  // Synchronously attach trace ID
  config.headers['x-request-id'] = crypto.randomUUID();

  try {
    const user = await userManager.getUser();
    if (user && user.access_token) {
      config.headers.Authorization = `Bearer ${user.access_token}`;
    }
  } catch (error) {
    console.error("Error extracting token for request:", error);
  }
  
  return config;
}, (error) => {
  return Promise.reject(error);
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      console.error(JSON.stringify({
        event: 'API_FAILURE',
        endpoint: error.config?.url,
        method: error.config?.method,
        status: error.response.status,
        message: error.response.data?.error || error.message,
        requestId: error.config?.headers['x-request-id']
      }));

      // Force sign-in on 401 if token is dead
      if (error.response.status === 401) {
        userManager.signinRedirect();
      }
    } else {
      console.error(JSON.stringify({
        event: 'NETWORK_ERROR',
        message: error.message
      }));
    }
    return Promise.reject(error);
  }
);

export default api;
