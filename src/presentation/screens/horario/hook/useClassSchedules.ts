import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { HOST_URL } from '../../../../../utils/envconfig';
import { getNextDateForDay } from '../service';
import { Alert } from 'react-native';

interface ClassSchedule {
  _id: string;
  name: string;
  dayOfWeek: string;
  time: string;
  instructorId: {
    name: string;
    email: string;
  };
}

export const useClassSchedules = (dayOfWeek: string) => {
  const [classSchedules, setClassSchedules] = useState<ClassSchedule[]>([]);
const [userRegistrations, setUserRegistrations] = useState<string[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const nextDate = getNextDateForDay(dayOfWeek);

  const fetchClassSchedules = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await axios.get(
        `${HOST_URL}/api/classes/${dayOfWeek}`
      );

      setClassSchedules(response.data ?? []);
    } catch (err: any) {
      console.error('Error fetching schedules:', err);
      setError('Error cargando horarios');
    } finally {
      setLoading(false);
    }
  }, [dayOfWeek]);

const handleClassRegistration = useCallback(
  async (classId: string) => {
    if (userRegistrations.includes(classId)) {
      return { success: false, code: 'ALREADY_REGISTERED' };
    }

    try {
      const token = await AsyncStorage.getItem('token');

      const response = await axios.post(
        `${HOST_URL}/api/classes/registerClass`,
        { classId, dayOfWeek },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setUserRegistrations(prev => [...prev, classId]);

      return {
        success: true,
        date: response.data.date,
      };

      } catch (error: any) {
        const code: string = error.response?.data?.code ?? 'UNKNOWN';
        if (code === 'ALREADY_REGISTERED') {
          setUserRegistrations(prev => [...prev, classId]);
        }
        return { success: false, code };
      }
  },
  [dayOfWeek, userRegistrations]
);
  const fetchRegistrations = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const { data } = await axios.get(`${HOST_URL}/api/classes/myRegistrations`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUserRegistrations(data.map((r: { classId: string }) => r.classId));
    } catch (err) {
      console.error('Error fetching registrations:', err);
    }
  }, []);

  useEffect(() => {
    fetchRegistrations();
    fetchClassSchedules();
  }, [fetchRegistrations, fetchClassSchedules]);

  return {
    classSchedules,
    loading,
    error,
    userRegistrations,
    refetch: fetchClassSchedules,
    handleClassRegistration,
  };
};