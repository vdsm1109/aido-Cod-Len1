
# Deployment Checklist

Use this checklist before submitting your app to stores.

## 1. Pre-Release Testing

- [ ] **Functionality**:
    - [ ] Login/Logout works offline and online.
    - [ ] Data syncs correctly between devices.
    - [ ] CRUD operations work for all modules (Cages, Production, Incubation, Feeding).
- [ ] **UI/UX**:
    - [ ] App looks good on Safe Area (Notch) devices.
    - [ ] Dark mode works correctly.
    - [ ] Inputs are not covered by the keyboard.
- [ ] **Performance**:
    - [ ] App starts within 3 seconds.
    - [ ] Scroll is smooth on long lists.

## 2. Android (Google Play Console)

- [ ] **Versioning**: Update `versionCode` and `versionName` in `android/app/build.gradle`.
- [ ] **Signing**: Ensure Release Keystore is secure and configured.
- [ ] **Build**: Generate `.aab` (App Bundle), not `.apk`.
- [ ] **Listing**:
    - [ ] App Icon (512x512).
    - [ ] Feature Graphic (1024x500).
    - [ ] Screenshots (Phone, 7-inch tablet, 10-inch tablet).
    - [ ] Short & Full Description.
    - [ ] Privacy Policy URL.

## 3. iOS (App Store Connect)

- [ ] **Versioning**: Update `Version` and `Build` in Xcode (Target > General).
- [ ] **Signing**: Ensure "Distribution" certificate is active.
- [ ] **Icons**: Ensure all sizes in `AppIcon` assets are filled.
- [ ] **Listing**:
    - [ ] Screenshots (6.5" Display, 5.5" Display, iPad Pro).
    - [ ] Promotional Text & Description.
    - [ ] Keywords.
    - [ ] Support URL & Privacy Policy URL.
- [ ] **Compliance**: Check "No" for Encryption export compliance (if using standard HTTPS).

## 4. Post-Deployment

- [ ] Monitor Supabase logs for errors.
- [ ] Check Google Play Vitals for crash rates.
- [ ] Respond to user reviews.
