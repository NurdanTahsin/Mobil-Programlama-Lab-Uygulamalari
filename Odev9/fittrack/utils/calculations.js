export function calculateTotals(activities) {
  return activities.reduce(
    (totals, activity) => ({
      count: totals.count + 1,
      steps: totals.steps + (Number(activity.steps) || 0),
      distanceKm: totals.distanceKm + (Number(activity.distanceKm) || 0),
      durationSeconds: totals.durationSeconds + (Number(activity.durationSeconds) || 0),
    }),
    { count: 0, steps: 0, distanceKm: 0, durationSeconds: 0 }
  );
}

export function getLastSevenDays(activities, now = new Date()) {
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(now);
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() - (6 - index));
    const nextDay = new Date(day);
    nextDay.setDate(nextDay.getDate() + 1);
    const dailyActivities = activities.filter((activity) => {
      const startedAt = new Date(activity.startedAt);
      return !Number.isNaN(startedAt.getTime()) && startedAt >= day && startedAt < nextDay;
    });

    return {
      date: day,
      label: new Intl.DateTimeFormat('tr-TR', { weekday: 'short' }).format(day),
      count: dailyActivities.length,
      durationSeconds: dailyActivities.reduce(
        (sum, activity) => sum + (Number(activity.durationSeconds) || 0),
        0
      ),
      distanceKm: dailyActivities.reduce(
        (sum, activity) => sum + (Number(activity.distanceKm) || 0),
        0
      ),
    };
  });
}
