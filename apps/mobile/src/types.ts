import type { ImageSourcePropType } from 'react-native';

export type Bird = {
  id: string;
  name: string;
  scientificName: string;
  family: string;
  description: string;
  location: string;
  image: ImageSourcePropType;
  sound: number;
};

export type Sighting = {
  id: string;
  birdId: string;
  observedAt: string;
  location: string;
  notes: string;
  createdAt: string;
  syncStatus: 'pending' | 'synced';
};

export type BirdPack = {
  id: string;
  name: string;
  description: string;
  sizeLabel: string;
  birdIds: string[];
};
