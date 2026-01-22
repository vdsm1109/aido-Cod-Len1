
# Permissions Guide

This document outlines the system permissions required by the Poultry Manager app and how they are handled.

## 1. Android Permissions (`AndroidManifest.xml`)

| Permission | Usage | Justification for Google Play |
| :--- | :--- | :--- |
| `INTERNET` | Connectivity | Required to communicate with Supabase backend. |
| `CAMERA` | User Photos | Allows users to take photos of cages or medical issues (future feature). |
| `READ_EXTERNAL_STORAGE` | File Uploads | Allows picking existing photos for records. |
| `WRITE_EXTERNAL_STORAGE` | Downloads | Allows saving reports (PDF/CSV) to the device. |

## 2. iOS Permissions (`Info.plist`)

| Key | Usage Description (Displayed to User) |
| :--- | :--- |
| `NSCameraUsageDescription` | "To take photos of birds or equipment" |
| `NSPhotoLibraryUsageDescription` | "To select photos of birds" |
| `NSPhotoLibraryAddUsageDescription` | "To save photos to your library" |

## 3. Runtime Permission Handling

In Capacitor/React, we do not request permissions on app launch. Instead, we request them **Just-in-Time** (JIT) when the user attempts an action that requires them.

**Example Code:**

