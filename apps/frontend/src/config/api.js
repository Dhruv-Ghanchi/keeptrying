/**
 * API Configuration
 * 
 * Centralized API configuration and base URL.
 * 
 * In development, uses Vite proxy (see vite.config.js)
 * In production, uses full URL from environment variable
 */

// Use proxy in development (Vite handles the proxy to localhost:3000)
// Use full URL in production or if VITE_API_URL is explicitly set
const API_BASE_URL = import.meta.env.VITE_API_URL || 
  (import.meta.env.DEV ? '/api' : 'http://localhost:3000/api');

export default API_BASE_URL;


