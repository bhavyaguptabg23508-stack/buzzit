# Buzzit Mobile (Expo + Native Kotlin)

Expo React Native mobile app with a custom native Android Kotlin `NotificationListenerService` module (`modules/spend-listener`) that detects UPI/bank debit notifications on-device and triggers automatic round-ups.

## Build an Android APK in the Cloud (EAS Build)

1. Install EAS CLI and log in to your Expo account:
   ```powershell
   npm.cmd install -g eas-cli
   eas login
   ```
2. Link this project to your Expo account (`extra.eas.projectId`):
   ```powershell
   cd buzzit-mobile
   eas init
   ```
3. Build a standalone shareable Android APK (`preview` profile) or a Development Client APK (`development` profile):
   ```powershell
   eas build --platform android --profile preview
   ```
4. Download the `.apk` link from EAS onto your Android phone and install it.

## Enable Automatic Spend Detection on Android

1. Open **Buzzit → Profile → Auto Round-Up Listener → Enable Access**.
2. If you sideloaded the APK on Android 13+, first open **Android Settings → Apps → Buzzit → ⋮ (top right) → Allow restricted settings**.
3. Turn ON **Buzzit Auto Round-Up Listener** under **Notification Access**.
4. Use **Test Parser** in the Profile tab to verify the Kotlin parser end-to-end.
