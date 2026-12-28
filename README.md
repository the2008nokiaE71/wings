# Wings

Wings is a prototype professional birding app designed for low-end hardware, limited storage, and offline use.

## Prototype architecture

- `apps/mobile/android`: native Android client built with Java and the Android SDK.
- `apps/api`: planned FastAPI backend with Postgres storage for optional sighting synchronization.

The Android prototype includes a curated offline bird catalog, a persistent personal bird list, and a deep camo green interface. It uses only Android framework APIs and requires no network permission.

## Android prototype

Open `apps/mobile/android` in Android Studio, or build with JDK 17 and Android SDK 35:

```bash
cd apps/mobile/android
./gradlew assembleDebug
```

The debug APK is generated at `app/build/outputs/apk/debug/app-debug.apk`.

## Status

Basic Android prototype with an offline bird catalog and personal bird list.
