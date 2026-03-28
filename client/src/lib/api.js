import { useState, useEffect } from 'react';

// Base API wrapper
const API_URL = '/api';

export const useGhostData = (daysAgo = 30) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${API_URL}/ghost?days=${daysAgo}`);
        const result = await response.json();
        
        if (result.success) {
          setData(result.data);
        } else {
          throw new Error(result.error || 'Failed to fetch data');
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [daysAgo]);

  return { data, loading, error };
};

export const useHistoryData = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await fetch(`${API_URL}/ghost/history`);
        const result = await response.json();
        
        if (result.success) {
          setHistory(result.data);
        }
      } catch (err) {
        console.error('Failed to fetch history:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  return { history, loading };
};

export const forecastQOTD = async (titles) => {
  try {
    const response = await fetch(`${API_URL}/forecast`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ titles }),
    });
    
    const result = await response.json();
    if (result.success) {
      return result.data;
    }
    throw new Error(result.error);
  } catch (err) {
    console.error('Forecast failed:', err);
    throw err;
  }
};

export const useAttendanceData = () => {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        const response = await fetch(`${API_URL}/attendance`);
        const result = await response.json();
        
        if (result.success) {
          setAttendance(result.data);
        }
      } catch (err) {
        console.error('Failed to fetch attendance:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAttendance();
  }, []);

  return { attendance, loading };
};
