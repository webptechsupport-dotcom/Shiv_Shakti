# Mobile Store Submission & Project Handover Checklist

## 1. Store Account Ownership
- **Google Play Console** and **Apple Developer Program** accounts must be registered and owned directly by **SHIV SHAKTI TRAVELS**.
- Configure Expo EAS credentials under the client's Expo organization (`apps/mobile/eas.json`).

## 2. EAS Build Commands (Android & iOS)
```bash
cd apps/mobile
eas build --platform android --profile preview     # APK for QA testing
eas build --platform android --profile production  # AAB for Play Store
eas build --platform ios --profile production      # IPA for App Store Connect
```

## 3. Production Handover Prerequisites
1. Complete Razorpay merchant KYC and update `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` in the secret manager.
2. Complete Indian TRAI DLT registration for transactional SMS templates if SMS OTP is enabled.
3. Replace placeholder customer support phone, email, office address, and draft policy texts (`Terms`, `Privacy`, `Cancellation Slabs`) in `system_settings` and web pages.
4. Rotate `INITIAL_ADMIN_PASSWORD`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, and `TICKET_VERIFICATION_SECRET` prior to production launch.
