import { getPendingSightings, markSightingsSynced } from './database';

export async function syncPendingSightings(apiUrl: string, userId: string): Promise<number> {
  const pending = await getPendingSightings();
  if (pending.length === 0) {
    return 0;
  }

  const response = await fetch(`${apiUrl.replace(/\/$/, '')}/sightings/sync`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-User-Id': userId
    },
    body: JSON.stringify({
      sightings: pending.map((sighting) => ({
        client_id: sighting.id,
        bird_id: sighting.birdId,
        observed_at: sighting.observedAt,
        location: sighting.location,
        notes: sighting.notes,
        created_at: sighting.createdAt
      }))
    })
  });

  if (!response.ok) {
    throw new Error(`Sync failed with status ${response.status}`);
  }

  await markSightingsSynced(pending.map((sighting) => sighting.id));
  return pending.length;
}
