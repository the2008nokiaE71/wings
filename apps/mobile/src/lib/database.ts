import * as SQLite from 'expo-sqlite';

import type { Sighting } from '../types';
import { validateSightingInput, type NewSightingInput } from './validation';

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

async function initializeDatabase(): Promise<SQLite.SQLiteDatabase> {
  const database = await SQLite.openDatabaseAsync('wings.db');
  await database.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS sightings (
      id TEXT PRIMARY KEY,
      bird_id TEXT NOT NULL,
      observed_at TEXT NOT NULL,
      location TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      sync_status TEXT NOT NULL DEFAULT 'pending'
    );
    CREATE TABLE IF NOT EXISTS downloaded_packs (
      id TEXT PRIMARY KEY
    );
  `);
  return database;
}

export function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = initializeDatabase();
  }
  return databasePromise;
}

const sightingSelection = `
  SELECT
    id,
    bird_id AS birdId,
    observed_at AS observedAt,
    location,
    notes,
    created_at AS createdAt,
    sync_status AS syncStatus
  FROM sightings
`;

export async function listSightings(): Promise<Sighting[]> {
  const database = await getDatabase();
  return database.getAllAsync<Sighting>(`${sightingSelection} ORDER BY observed_at DESC`);
}

export async function getPendingSightings(): Promise<Sighting[]> {
  const database = await getDatabase();
  return database.getAllAsync<Sighting>(`${sightingSelection} WHERE sync_status = 'pending' ORDER BY created_at ASC`);
}

export async function addSighting(input: NewSightingInput): Promise<Sighting> {
  const sighting = validateSightingInput(input);
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const createdAt = new Date().toISOString();
  const database = await getDatabase();

  await database.runAsync(
    `INSERT INTO sightings (id, bird_id, observed_at, location, notes, created_at, sync_status)
     VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
    id,
    sighting.birdId,
    sighting.observedAt,
    sighting.location,
    sighting.notes,
    createdAt
  );

  return { id, ...sighting, createdAt, syncStatus: 'pending' };
}

export async function markSightingsSynced(ids: string[]): Promise<void> {
  if (ids.length === 0) {
    return;
  }
  const database = await getDatabase();
  await database.withTransactionAsync(async () => {
    for (const id of ids) {
      await database.runAsync('UPDATE sightings SET sync_status = ? WHERE id = ?', 'synced', id);
    }
  });
}

export async function listDownloadedPackIds(): Promise<string[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<{ id: string }>('SELECT id FROM downloaded_packs ORDER BY id');
  return rows.map((row) => row.id);
}

export async function downloadPack(id: string): Promise<void> {
  const database = await getDatabase();
  await database.runAsync('INSERT OR REPLACE INTO downloaded_packs (id) VALUES (?)', id);
}

export async function removeDownloadedPack(id: string): Promise<void> {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM downloaded_packs WHERE id = ?', id);
}
