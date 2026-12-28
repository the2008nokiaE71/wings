import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  Modal,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { StatusBar } from 'expo-status-bar';

import { DEMO_BIRDS, DEMO_PACKS } from './src/data/birds';
import {
  addSighting,
  downloadPack,
  listDownloadedPackIds,
  listSightings,
  removeDownloadedPack
} from './src/lib/database';
import { syncPendingSightings } from './src/lib/sync';
import { colors } from './src/theme';
import type { Bird, Sighting } from './src/types';

const tabs = [
  { id: 'birds', label: 'Birds' },
  { id: 'list', label: 'My list' },
  { id: 'packs', label: 'Packs' }
] as const;

type TabId = (typeof tabs)[number]['id'];

function getBirdName(id: string): string {
  return DEMO_BIRDS.find((bird) => bird.id === id)?.name ?? id;
}

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

export default function App() {
  const [tab, setTab] = useState<TabId>('birds');
  const [sightings, setSightings] = useState<Sighting[]>([]);
  const [downloadedPackIds, setDownloadedPackIds] = useState<string[]>([]);
  const [selectedBird, setSelectedBird] = useState<Bird | null>(null);
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [playingBirdId, setPlayingBirdId] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const playerRef = useRef<AudioPlayer | null>(null);

  const refresh = useCallback(async () => {
    const [nextSightings, nextPackIds] = await Promise.all([listSightings(), listDownloadedPackIds()]);
    setSightings(nextSightings);
    setDownloadedPackIds(nextPackIds);
  }, []);

  useEffect(() => {
    refresh().catch(() => Alert.alert('Storage unavailable', 'The local database could not be opened.'));
  }, [refresh]);

  useEffect(() => {
    return () => {
      playerRef.current?.remove();
    };
  }, []);

  const playSound = (bird: Bird) => {
    try {
      playerRef.current?.remove();
      const player = createAudioPlayer(bird.sound);
      playerRef.current = player;
      player.addListener('playbackStatusUpdate', (status) => {
        if (status.didJustFinish) {
          setPlayingBirdId(null);
        }
      });
      setPlayingBirdId(bird.id);
      player.play();
    } catch {
      Alert.alert('Playback unavailable', 'The demo sound could not be played.');
    }
  };

  const openSighting = (bird: Bird) => {
    setSelectedBird(bird);
    setLocation('');
    setNotes('');
  };

  const saveSighting = async () => {
    if (!selectedBird) {
      return;
    }
    try {
      await addSighting({
        birdId: selectedBird.id,
        observedAt: new Date().toISOString(),
        location,
        notes
      });
      setSelectedBird(null);
      setLocation('');
      setNotes('');
      await refresh();
      setTab('list');
    } catch (error) {
      Alert.alert('Could not save sighting', error instanceof Error ? error.message : 'Unknown error');
    }
  };

  const sync = async () => {
    const apiUrl = process.env.EXPO_PUBLIC_API_URL;
    if (!apiUrl) {
      Alert.alert('Sync not configured', 'Set EXPO_PUBLIC_API_URL to sync sightings.');
      return;
    }
    setSyncing(true);
    try {
      const userId = process.env.EXPO_PUBLIC_USER_ID ?? 'prototype-user';
      const count = await syncPendingSightings(apiUrl, userId);
      await refresh();
      Alert.alert('Sync complete', count === 0 ? 'No pending sightings.' : `${count} sighting(s) synced.`);
    } catch (error) {
      Alert.alert('Sync failed', error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setSyncing(false);
    }
  };

  const togglePack = async (packId: string) => {
    try {
      if (downloadedPackIds.includes(packId)) {
        await removeDownloadedPack(packId);
      } else {
        await downloadPack(packId);
      }
      await refresh();
    } catch {
      Alert.alert('Pack update failed', 'The offline pack could not be updated.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <Text style={styles.title}>Wings</Text>
        <Text style={styles.subtitle}>Field notes, offline.</Text>
      </View>
      <View style={styles.tabBar}>
        {tabs.map((item) => {
          const active = tab === item.id;
          return (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              onPress={() => setTab(item.id)}
              style={[styles.tab, active && styles.tabActive]}
            >
              <Text style={[styles.tabText, active && styles.tabTextActive]}>{item.label}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.content}>
        {tab === 'birds' && (
          <FlatList
            data={DEMO_BIRDS}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <View style={styles.birdHeader}>
                  <Image source={item.image} style={styles.birdImage} />
                  <View style={styles.birdTitles}>
                    <Text style={styles.cardTitle}>{item.name}</Text>
                    <Text style={styles.cardSubtitle}>{item.scientificName}</Text>
                    <Text style={styles.meta}>{item.family}</Text>
                  </View>
                </View>
                <Text style={styles.body}>{item.description}</Text>
                <Text style={styles.location}>{item.location}</Text>
                <View style={styles.buttonRow}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => playSound(item)}
                    style={[styles.button, styles.secondaryButton]}
                  >
                    <Text style={styles.secondaryButtonText}>
                      {playingBirdId === item.id ? 'Playing…' : 'Play sound'}
                    </Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => openSighting(item)}
                    style={[styles.button, styles.primaryButton]}
                  >
                    <Text style={styles.primaryButtonText}>Add sighting</Text>
                  </Pressable>
                </View>
              </View>
            )}
          />
        )}
        {tab === 'list' && (
          <View style={styles.flex}>
            <FlatList
              data={sightings}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.listContent}
              ListEmptyComponent={<Text style={styles.emptyText}>No sightings yet. Add one from the Birds tab.</Text>}
              renderItem={({ item }) => (
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>{getBirdName(item.birdId)}</Text>
                  <Text style={styles.meta}>{formatDate(item.observedAt)}</Text>
                  <Text style={styles.location}>{item.location}</Text>
                  {item.notes.length > 0 && <Text style={styles.body}>{item.notes}</Text>}
                  <Text style={[styles.meta, item.syncStatus === 'pending' && styles.pendingText]}>
                    {item.syncStatus === 'pending' ? 'Waiting to sync' : 'Synced'}
                  </Text>
                </View>
              )}
            />
            <Pressable
              accessibilityRole="button"
              disabled={syncing}
              onPress={sync}
              style={[styles.syncButton, syncing && styles.disabled]}
            >
              <Text style={styles.primaryButtonText}>{syncing ? 'Syncing…' : 'Sync sightings'}</Text>
            </Pressable>
          </View>
        )}
        {tab === 'packs' && (
          <FlatList
            data={DEMO_PACKS}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => {
              const downloaded = downloadedPackIds.includes(item.id);
              return (
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>{item.name}</Text>
                  <Text style={styles.body}>{item.description}</Text>
                  <Text style={styles.meta}>{item.sizeLabel} · {item.birdIds.length} species</Text>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => togglePack(item.id)}
                    style={[styles.button, downloaded ? styles.secondaryButton : styles.primaryButton]}
                  >
                    <Text style={downloaded ? styles.secondaryButtonText : styles.primaryButtonText}>
                      {downloaded ? 'Remove offline pack' : 'Download pack'}
                    </Text>
                  </Pressable>
                </View>
              );
            }}
          />
        )}
      </View>
      <Modal
        visible={selectedBird !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedBird(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Add sighting</Text>
            {selectedBird && <Text style={styles.cardSubtitle}>{selectedBird.name}</Text>}
            <TextInput
              placeholder="Location"
              placeholderTextColor={colors.muted}
              value={location}
              onChangeText={setLocation}
              style={styles.input}
            />
            <TextInput
              placeholder="Notes"
              placeholderTextColor={colors.muted}
              value={notes}
              onChangeText={setNotes}
              multiline
              style={[styles.input, styles.notesInput]}
            />
            <View style={styles.modalActions}>
              <Pressable
                accessibilityRole="button"
                onPress={() => setSelectedBird(null)}
                style={[styles.button, styles.secondaryButton]}
              >
                <Text style={styles.secondaryButtonText}>Cancel</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={saveSighting}
                style={[styles.button, styles.primaryButton]}
              >
                <Text style={styles.primaryButtonText}>Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background
  },
  flex: {
    flex: 1
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16
  },
  title: {
    color: colors.text,
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: 0.5
  },
  subtitle: {
    color: colors.muted,
    fontSize: 15,
    marginTop: 4
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 4,
    marginHorizontal: 16,
    marginBottom: 12
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 12
  },
  tabActive: {
    backgroundColor: colors.accent
  },
  tabText: {
    color: colors.muted,
    fontWeight: '600'
  },
  tabTextActive: {
    color: colors.background
  },
  content: {
    flex: 1,
    paddingHorizontal: 16
  },
  listContent: {
    paddingBottom: 24
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 20,
    padding: 16,
    marginBottom: 14
  },
  birdHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12
  },
  birdImage: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: colors.surfaceRaised
  },
  birdTitles: {
    flex: 1,
    marginLeft: 12
  },
  cardTitle: {
    color: colors.text,
    fontSize: 19,
    fontWeight: '700'
  },
  cardSubtitle: {
    color: colors.accentStrong,
    fontSize: 14,
    fontStyle: 'italic',
    marginTop: 3
  },
  meta: {
    color: colors.muted,
    fontSize: 13,
    marginTop: 6
  },
  body: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 21,
    marginTop: 8
  },
  location: {
    color: colors.accentStrong,
    fontSize: 14,
    marginTop: 8
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    alignItems: 'center'
  },
  primaryButton: {
    backgroundColor: colors.accent
  },
  secondaryButton: {
    backgroundColor: colors.surfaceRaised
  },
  primaryButtonText: {
    color: colors.background,
    fontWeight: '700'
  },
  secondaryButtonText: {
    color: colors.text,
    fontWeight: '600'
  },
  emptyText: {
    color: colors.muted,
    fontSize: 15,
    textAlign: 'center',
    marginTop: 48,
    lineHeight: 22
  },
  pendingText: {
    color: colors.accentStrong
  },
  syncButton: {
    backgroundColor: colors.accent,
    padding: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 12
  },
  disabled: {
    opacity: 0.6
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'flex-end'
  },
  modalCard: {
    backgroundColor: colors.surface,
    padding: 20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24
  },
  modalTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 4
  },
  input: {
    backgroundColor: colors.background,
    color: colors.text,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginTop: 16
  },
  notesInput: {
    minHeight: 88,
    textAlignVertical: 'top'
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 16
  }
});
