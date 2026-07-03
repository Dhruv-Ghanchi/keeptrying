/**
 * Public Service
 *
 * Handles public API calls that don't require authentication.
 */

import axios from 'axios';
import API_BASE_URL from '../config/api.js';

const publicApi = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Get public itinerary for a trip (no authentication required)
 */
export const getPublicItinerary = async (tripId) => {
  try {
    const response = await publicApi.get(`/public/trips/${tripId}/itinerary`);
    return response.data;
  } catch (error) {
    throw error.response?.data || { error: { message: 'Failed to fetch public itinerary' } };
  }
};
