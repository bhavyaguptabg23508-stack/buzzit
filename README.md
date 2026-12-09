# Buzzit Workspace

## Structure
- `buzzit-mobile/` — Expo (React Native) + Native Kotlin Android app with automatic UPI/SMS round-up detection (`plugins/withBuzzitSpendNative.js`) and `AsyncStorage` persistence.
- `project/` — Next.js web app (Firebase-free, `localStorage` persistence).

## Fast Cloud APK Builds (GitHub Actions)
Pushing changes inside `buzzit-mobile/` to `main` (or clicking **Actions → Build Buzzit Android APK → Run workflow** on GitHub) compiles the Android `.apk` in ~3–5 minutes using cached Gradle & Node layers and uploads it as a downloadable artifact (`buzzit-android-release-apk`).

## Local Web App
```powershell
cd project
npm.cmd run dev
```
Open `http://localhost:9002`.
