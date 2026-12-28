import type { Bird, BirdPack } from '../types';

export const DEMO_BIRDS: Bird[] = [
  {
    id: 'european-robin',
    name: 'European Robin',
    scientificName: 'Erithacus rubecula',
    family: 'Muscicapidae',
    description: 'A small garden bird with an orange-red breast and a clear, musical call.',
    location: 'Gardens and woodland',
    image: require('../../assets/robin.png'),
    sound: require('../../assets/robin.wav')
  },
  {
    id: 'eurasian-wren',
    name: 'Eurasian Wren',
    scientificName: 'Troglodytes troglodytes',
    family: 'Troglodytidae',
    description: 'A tiny, active bird with a short tail and a surprisingly loud song.',
    location: 'Hedges and dense cover',
    image: require('../../assets/wren.png'),
    sound: require('../../assets/wren.wav')
  },
  {
    id: 'grey-heron',
    name: 'Grey Heron',
    scientificName: 'Ardea cinerea',
    family: 'Ardeidae',
    description: 'A tall wetland bird that hunts fish and amphibians beside calm water.',
    location: 'Rivers, lakes, and marshes',
    image: require('../../assets/heron.png'),
    sound: require('../../assets/heron.wav')
  }
];

export const DEMO_PACKS: BirdPack[] = [
  {
    id: 'garden-birds',
    name: 'Garden birds',
    description: 'Robins and wrens with local field notes.',
    sizeLabel: '8 KB demo media',
    birdIds: ['european-robin', 'eurasian-wren']
  },
  {
    id: 'wetland-birds',
    name: 'Wetland birds',
    description: 'Herons and wetland identification notes.',
    sizeLabel: '3 KB demo media',
    birdIds: ['grey-heron']
  }
];
