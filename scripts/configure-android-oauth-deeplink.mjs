import { readFileSync, writeFileSync } from "node:fs";

const manifestPath = "android/app/src/main/AndroidManifest.xml";
const stringsPath = "android/app/src/main/res/values/strings.xml";
const appScheme = "com.thalinest.app";

let manifest = readFileSync(manifestPath, "utf8");
let strings = readFileSync(stringsPath, "utf8");

if (!strings.includes('name="custom_url_scheme"')) {
  if (!strings.includes("</resources>")) {
    throw new Error("Android strings.xml is missing its resources root.");
  }
  strings = strings.replace(
    "</resources>",
    `    <string name="custom_url_scheme">${appScheme}</string>\n</resources>`,
  );
} else {
  strings = strings.replace(
    /(<string\s+name="custom_url_scheme">)[^<]*(<\/string>)/,
    `$1${appScheme}$2`,
  );
}

const activityMatch = manifest.match(/<activity\b[^>]*android:name="[^"]*MainActivity"[^>]*>/);
if (!activityMatch) {
  throw new Error("Unable to find the Capacitor MainActivity in AndroidManifest.xml.");
}

let activityTag = activityMatch[0];
if (/android:launchMode=/.test(activityTag)) {
  activityTag = activityTag.replace(/android:launchMode="[^"]*"/, 'android:launchMode="singleTask"');
} else {
  activityTag = activityTag.replace(/>$/, ' android:launchMode="singleTask">');
}
manifest = manifest.replace(activityMatch[0], activityTag);

if (!manifest.includes('android:host="auth"') || !manifest.includes('android:path="/callback"')) {
  const activityIndex = manifest.indexOf(activityTag);
  const closingActivityIndex = manifest.indexOf("</activity>", activityIndex);
  if (closingActivityIndex < 0) {
    throw new Error("Unable to find the end of MainActivity in AndroidManifest.xml.");
  }

  const intentFilter = `
            <intent-filter android:autoVerify="false">
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="@string/custom_url_scheme" android:host="auth" android:path="/callback" />
            </intent-filter>
`;
  manifest = manifest.slice(0, closingActivityIndex) + intentFilter + manifest.slice(closingActivityIndex);
}

writeFileSync(stringsPath, strings);
writeFileSync(manifestPath, manifest);
console.log("Configured com.thalinest.app://auth/callback for native Supabase OAuth.");
