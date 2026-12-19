# Boardfolio App

Cross-platform Expo client for Boardfolio, targeting Android, iOS, and the web. The app is designed to work offline first: builds are stored in SQLite immediately, while account-backed API synchronization can be added without making local use depend on a connection or an account.

## Current foundation

- Expo Router navigation with system light/dark theme support
- Localized user-facing text with a United States English locale
- SQLite schema migrations and repositories
- Local-first build creation, editing, deletion, and tombstones
- Keyboard-component data layer
- API client configured through an environment variable

## Run locally

Requires a current Node.js installation and an Expo-compatible device, simulator, or browser.

```powershell
npm install
npx expo start
```

Create a local environment file at `Boardfolio.ReactNativeApp/.env.local` when the app needs to reach the API:

```dotenv
EXPO_PUBLIC_API_URL=http://YOUR-LAN-IP:PORT
```

Use the computer's LAN IP—not `localhost`—when testing from a physical device. The local environment file is intentionally excluded from source control.

## Validate changes

```powershell
npm run lint
npx tsc --noEmit
```

## Project structure

| Path | Responsibility |
| --- | --- |
| `src/app` | Expo Router screens and layouts |
| `src/api` | Shared API client |
| `src/components` | Reusable application UI |
| `src/features/builds` | Build domain, local repository, service, hooks, and screens support |
| `src/features/keyboard-components` | Keyboard-component domain and persistence |
| `src/i18n` | Locale dictionaries and translation utilities |
| `src/storage` | SQLite setup and ordered migrations |
| `src/theme` | Theme-aware color tokens |

## Offline-first behavior

Anonymous users keep their data locally and do not need an account. Local mutations should complete first and be reflected in the UI immediately. After a user signs in, synchronization can associate eligible local records with the account and upload them safely. Records should remain on the device until the server confirms synchronization; tombstones preserve deletions that still need to be sent.
