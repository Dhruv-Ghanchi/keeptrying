import { useState, useCallback, useEffect } from 'react';
import * as tripService from '../services/tripService.js';

export const useTrips = () => {
  const [trips, setTrips] = useState([]);
  const [activeTrip, setActiveTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchTrips = useCallback(async (retryCount = 0) => {
    try {
      if (retryCount === 0) setLoading(true);
      setError(null);
      const response = await tripService.getTrips();
      // The API returns { success: true, data: { trips: [] } }
      setTrips(response.data?.trips || []);
      setLoading(false); // Success, stop loading
    } catch (err) {
      if (retryCount < 1) {
        console.error("Fetch failed, retrying once in 1000ms...", err);
        // Keep loading true during retry
        setTimeout(() => fetchTrips(retryCount + 1), 1000);
      } else {
        console.error("Kong Gateway Connection Refused:", err.response?.status || err.message);
        setError('Unable to load your journeys. Please try again later.');
        setLoading(false); // Failure after retries, stop loading
      }
    }
  }, []);

  const createTrip = async (tripData) => {
    try {
      setError(null);
      const response = await tripService.createTrip(tripData);
      const newTrip = response.data?.trip;
      setTrips(prev => [newTrip, ...prev]);
      return newTrip;
    } catch (err) {
      console.error("Failed to create trip:", err);
      throw new Error('Failed to create journey. Please try again.');
    }
  };

  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchTrips();
  }, [fetchTrips]);

  return {
    trips,
    activeTrip,
    setActiveTrip,
    loading,
    error,
    fetchTrips,
    createTrip,
    isModalOpen,
    setIsModalOpen
  };
};
