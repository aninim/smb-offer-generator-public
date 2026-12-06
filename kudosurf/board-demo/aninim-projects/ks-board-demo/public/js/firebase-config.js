/* Public Firebase web config for ks-board-demo.
 * apiKey / appId / etc. are not secrets — filled from firebase apps:sdkconfig.
 * Do not invent a service-account private key.
 */

export const firebaseConfig = {
  apiKey: "AIza[REDACTED]",
  authDomain: "ks-board-demo.firebaseapp.com",
  projectId: "ks-board-demo",
  storageBucket: "ks-board-demo.firebasestorage.app",
  messagingSenderId: "369833829472",
  appId: "1:369833829472:web:66e01018090f658d188f05",
};

/** True when console/CLI web-app values still need to be pasted in. */
export function isConfigStubbed() {
  return (
    !firebaseConfig.apiKey ||
    firebaseConfig.apiKey.startsWith("YOUR_") ||
    !firebaseConfig.appId ||
    firebaseConfig.appId.startsWith("YOUR_")
  );
}
