# Wings

Wings is a prototype professional birding app designed for low-end hardware, limited storage, and offline use.

## Prototype architecture

- `apps/mobile`: native iOS and Android client built with React Native and Expo.
- `apps/api`: FastAPI backend with Postgres support for optional sighting synchronization.

The mobile prototype uses local SQLite storage, curated offline bird packs, compressed demo media, a personal sightings list, and a deep camo green interface. The real application build will be performed with the Mistral CLI on a developer computer.

## Mobile prototype

```bash
cd apps/mobile
npm install
npm test
npm run typecheck
npm start
```

Copy `.env.example` to `.env` and set `EXPO_PUBLIC_API_URL` to the running API URL. `EXPO_PUBLIC_USER_ID` defaults to `prototype-user`.

## API prototype

```bash
cd apps/api
cp .env.example .env
uv sync
uv run pytest
uv run uvicorn app.main:app --reload
```

Set `DATABASE_URL` to the Postgres database used by the Mistral app. The default local fallback is SQLite for easy prototyping.

## Prototype limits

- Demo images and sounds are synthetic.
- Pack download toggles local offline state; production packs need real media fetching and storage management.
- The API uses the `X-User-Id` header for prototype data isolation, not production authentication.
- Native app-store publishing and managed Studio deployment are not included.
