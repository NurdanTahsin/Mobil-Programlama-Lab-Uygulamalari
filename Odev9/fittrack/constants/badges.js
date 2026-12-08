import { Colors } from './theme';

export const BADGES = [
  {
    id: 'first-activity',
    title: 'İlk Adım',
    description: 'İlk aktiviteni tamamla.',
    icon: '♡',
    color: Colors.accentTeal,
    surface: Colors.tealSurface,
    qualifies: ({ activities }) => activities.length >= 1,
  },
  {
    id: 'five-thousand-steps',
    title: '5.000 Adım',
    description: 'Biriktirdiğin adımlar 5.000’e ulaşsın.',
    icon: '✦',
    color: Colors.accentAmber,
    surface: Colors.amberSurface,
    qualifies: ({ totalSteps }) => totalSteps >= 5000,
  },
  {
    id: 'five-kilometers',
    title: '5 Kilometre',
    description: 'Toplamda 5 kilometre hareket et.',
    icon: '➜',
    color: Colors.accentBlue,
    surface: Colors.blueSurface,
    qualifies: ({ totalDistanceKm }) => totalDistanceKm >= 5,
  },
  {
    id: 'seven-activities',
    title: 'İstikrar',
    description: 'Yedi aktivite kaydı tamamla.',
    icon: '✿',
    color: Colors.accentPlum,
    surface: Colors.plumSurface,
    qualifies: ({ activities }) => activities.length >= 7,
  },
];
