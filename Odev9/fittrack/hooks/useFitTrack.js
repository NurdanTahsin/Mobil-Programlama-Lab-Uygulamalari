import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { watchUserActivities, watchUserProfile } from '../services/firestoreService';

export default function useFitTrack() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    let profileLoaded = false;
    let activitiesLoaded = false;
    setLoading(true);
    setError('');

    const updateLoading = () => {
      if (active && profileLoaded && activitiesLoaded) setLoading(false);
    };
    const handleError = (error) => {
      if (active) {
        setError(error.message || 'FitTrack verileri yüklenemedi.');
        setLoading(false);
      }
    };

    const stopProfile = watchUserProfile(
      user.uid,
      (value) => {
        if (!active) return;
        setProfile(value);
        profileLoaded = true;
        updateLoading();
      },
      handleError
    );
    const stopActivities = watchUserActivities(
      user.uid,
      (value) => {
        if (!active) return;
        setActivities(value);
        activitiesLoaded = true;
        updateLoading();
      },
      handleError
    );

    return () => {
      active = false;
      stopProfile();
      stopActivities();
    };
  }, [user.uid]);

  return { profile, activities, loading, error };
}
