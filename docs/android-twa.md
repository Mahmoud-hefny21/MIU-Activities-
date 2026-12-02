# Android Trusted Web Activity signing

The Android wrapper for `com.miu.activities` should launch `https://miu-activities.vercel.app`. Chrome checks the signing certificate of the installed APK against the Digital Asset Links statement served by that origin.

1. In Google Play Console, open the app's **App integrity** page and copy the SHA-256 fingerprint under **App signing key certificate**. Play uses that certificate to sign delivered APKs. The upload certificate identifies the key used to submit builds.
2. Add the Play app signing fingerprint to `sha256_cert_fingerprints` in `public/.well-known/assetlinks.json`. During internal testing, the array can contain both the Play and debug fingerprints.
3. Before the public Play release, remove the debug fingerprint beginning with `B4:04:34:DD` and deploy the production-only statement to the existing Vercel project.
4. Confirm that an unauthenticated GET to `https://miu-activities.vercel.app/.well-known/assetlinks.json` returns HTTP 200 with `Content-Type: application/json`. Check that the statement still grants `delegate_permission/common.handle_all_urls` to `com.miu.activities` and lists the Play app signing fingerprint.
5. Install the Play-signed build from a Play testing track on Android and launch it from the app icon. Confirm that the start page opens without the Chrome address bar.

[Chrome guidance on Digital Asset Links and Android signing](https://developer.chrome.com/docs/android/trusted-web-activity/android-for-web-devs)
