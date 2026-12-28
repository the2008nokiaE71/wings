# Wings

Wings is a prototype professional birding app designed for low-end hardware, limited storage, and offline use.

## Prototype architecture

- `apps/mobile`: native iOS and Android client built with React Native and Expo.
- `apps/api`: FastAPI backend with Postgres storage for optional sighting synchronization.

The mobile prototype uses local SQLite storage, curated offline bird packs, compressed media, a personal sightings list, and a deep camo green interface. The real application build will be performed with the Mistral CLI on a developer computer.

## Status

Initial prototype scaffold.
