
# Android Build Guide

## 1. Local Android Studio Setup

1.  **Download Android Studio**: Get the latest version from [developer.android.com](https://developer.android.com/studio).
2.  **Install SDK Components**:
    *   Open Android Studio > SDK Manager.
    *   Install **Android SDK Platform 34** (or latest stable).
    *   Install **Android SDK Build-Tools**.
    *   Install **Android Emulator**.
3.  **Environment Variables**:
    *   Set `ANDROID_HOME` to your SDK location.
    *   Add `$ANDROID_HOME/platform-tools` to your PATH.

## 2. Gradle CLI Build (No Studio Required)

You can build the APK directly from the terminal without opening Android Studio.

1.  Navigate to the android folder:
    