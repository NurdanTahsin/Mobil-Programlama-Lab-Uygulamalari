import { BADGES } from '../constants/badges';
import { awardBadges, getAwardedBadgeIds } from './firestoreService';

export async function awardEligibleBadges(uid, activities) {
  const awardedIds = new Set(await getAwardedBadgeIds(uid));
  const totals = {
    activities,
    totalSteps: activities.reduce((sum, item) => sum + (Number(item.steps) || 0), 0),
    totalDistanceKm: activities.reduce(
      (sum, item) => sum + (Number(item.distanceKm) || 0),
      0
    ),
  };
  const newBadges = BADGES.filter((badge) => !awardedIds.has(badge.id) && badge.qualifies(totals));
  return awardBadges(uid, newBadges.map((badge) => badge.id));
}
