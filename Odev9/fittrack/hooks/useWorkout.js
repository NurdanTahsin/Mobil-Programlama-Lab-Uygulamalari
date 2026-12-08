import { useCallback, useEffect, useRef, useState } from 'react';
import * as Location from 'expo-location';
import { Pedometer } from 'expo-sensors';

const METERS_PER_KILOMETER = 1000;

function distanceBetween(start, end) {
  const radians = (degrees) => (degrees * Math.PI) / 180;
  const latitudeDifference = radians(end.latitude - start.latitude);
  const longitudeDifference = radians(end.longitude - start.longitude);
  const earthRadiusMeters = 6371000;
  const haversine =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(radians(start.latitude)) *
      Math.cos(radians(end.latitude)) *
      Math.sin(longitudeDifference / 2) ** 2;
  return earthRadiusMeters * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

export default function useWorkout() {
  const [status, setStatus] = useState('idle');
  const [activityType, setActivityType] = useState('walking');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [steps, setSteps] = useState(0);
  const [manualSteps, setManualSteps] = useState('0');
  const [distanceMeters, setDistanceMeters] = useState(0);
  const [route, setRoute] = useState([]);
  const [pedometerAvailable, setPedometerAvailable] = useState(false);
  const [gpsAvailable, setGpsAvailable] = useState(false);
  const [permissionMessage, setPermissionMessage] = useState('');
  const [sensorError, setSensorError] = useState('');

  const intervalRef = useRef(null);
  const locationSubscriptionRef = useRef(null);
  const stepSubscriptionRef = useRef(null);
  const elapsedRef = useRef(0);
  const startedAtRef = useRef(null);
  const timerStartedAtRef = useRef(null);
  const stepBaselineRef = useRef(null);
  const lastPositionRef = useRef(null);
  const distanceRef = useRef(0);
  const routeRef = useRef([]);
  const stepsRef = useRef(0);

  const stopSensors = useCallback(() => {
    locationSubscriptionRef.current?.remove();
    stepSubscriptionRef.current?.remove();
    locationSubscriptionRef.current = null;
    stepSubscriptionRef.current = null;
  }, []);

  const startSensors = useCallback(async () => {
    try {
      const available = await Pedometer.isAvailableAsync();
      setPedometerAvailable(available);
      if (available) {
        stepSubscriptionRef.current = Pedometer.watchStepCount(({ steps: count }) => {
          if (stepBaselineRef.current === null) stepBaselineRef.current = count;
          stepsRef.current = Math.max(0, count - stepBaselineRef.current);
          setSteps(stepsRef.current);
        });
      } else {
        setPermissionMessage('Adım sensörü bu cihazda kullanılamıyor; adım sayısını elle girebilirsin.');
      }
    } catch (error) {
      setSensorError(`Adım sensörü başlatılamadı: ${error.message}`);
      setPedometerAvailable(false);
    }

    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) {
        setGpsAvailable(false);
        setPermissionMessage((current) =>
          [current, 'Konum izni verilmedi; süre takibi devam eder, mesafe kaydedilmez.']
            .filter(Boolean)
            .join(' ')
        );
        return;
      }

      setGpsAvailable(true);
      locationSubscriptionRef.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          distanceInterval: 5,
          timeInterval: 4000,
        },
        (position) => {
          const point = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };
          if (lastPositionRef.current) {
            const segment = distanceBetween(lastPositionRef.current, point);
            if (segment > 0 && segment < 100) {
              distanceRef.current += segment;
              setDistanceMeters(distanceRef.current);
            }
          }
          lastPositionRef.current = point;
          routeRef.current = [...routeRef.current, point];
          setRoute(routeRef.current);
        }
      );
    } catch (error) {
      setGpsAvailable(false);
      setSensorError(`GPS takibi başlatılamadı: ${error.message}`);
    }
  }, []);

  const startTimer = useCallback(() => {
    timerStartedAtRef.current = Date.now();
    intervalRef.current = setInterval(() => {
      const next = elapsedRef.current + Math.floor((Date.now() - timerStartedAtRef.current) / 1000);
      setElapsedSeconds(next);
    }, 500);
  }, []);

  const start = useCallback(async () => {
    if (status !== 'idle') return;
    elapsedRef.current = 0;
    stepsRef.current = 0;
    stepBaselineRef.current = null;
    distanceRef.current = 0;
    routeRef.current = [];
    lastPositionRef.current = null;
    setElapsedSeconds(0);
    setSteps(0);
    setDistanceMeters(0);
    setRoute([]);
    setManualSteps('0');
    setPermissionMessage('');
    setSensorError('');
    startedAtRef.current = new Date().toISOString();
    setStatus('running');
    startTimer();
    await startSensors();
  }, [startSensors, startTimer, status]);

  const pause = useCallback(() => {
    if (status !== 'running') return;
    elapsedRef.current += Math.floor((Date.now() - timerStartedAtRef.current) / 1000);
    setElapsedSeconds(elapsedRef.current);
    clearInterval(intervalRef.current);
    intervalRef.current = null;
    stopSensors();
    lastPositionRef.current = null;
    setStatus('paused');
  }, [status, stopSensors]);

  const resume = useCallback(async () => {
    if (status !== 'paused') return;
    setPermissionMessage('');
    setSensorError('');
    setStatus('running');
    startTimer();
    await startSensors();
  }, [startSensors, startTimer, status]);

  const finish = useCallback(() => {
    if (status === 'running') {
      elapsedRef.current += Math.floor((Date.now() - timerStartedAtRef.current) / 1000);
    }
    clearInterval(intervalRef.current);
    intervalRef.current = null;
    stopSensors();
    const result = {
      activityType,
      startedAt: startedAtRef.current,
      durationSeconds: elapsedRef.current,
      steps: pedometerAvailable
        ? stepsRef.current
        : Math.max(0, Number.parseInt(manualSteps, 10) || 0),
      distanceKm: Number((distanceRef.current / METERS_PER_KILOMETER).toFixed(3)),
      route: routeRef.current,
    };
    setStatus('idle');
    return result;
  }, [activityType, manualSteps, pedometerAvailable, status, stopSensors]);

  useEffect(
    () => () => {
      clearInterval(intervalRef.current);
      stopSensors();
    },
    [stopSensors]
  );

  return {
    status,
    activityType,
    setActivityType,
    elapsedSeconds,
    steps,
    manualSteps,
    setManualSteps,
    distanceKm: distanceMeters / METERS_PER_KILOMETER,
    route,
    pedometerAvailable,
    gpsAvailable,
    permissionMessage,
    sensorError,
    start,
    pause,
    resume,
    finish,
  };
}
