import { Capacitor } from '@capacitor/core';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';

export async function initNativeShell() {
  if (!Capacitor.isNativePlatform()) return;

  try {
    await StatusBar.setStyle({ style: Style.Dark });
    await StatusBar.setBackgroundColor({ color: '#070912' });
    // Android 15+ draws edge-to-edge. Keep the WebView below the system bars
    // and use light icons on the dark shell. iOS keeps the call above.
    if (Capacitor.getPlatform() === 'android') {
      await StatusBar.setStyle({ style: Style.Light });
      await StatusBar.setOverlaysWebView({ overlay: false });
    }
    await SplashScreen.hide();
  } catch {
    // plugins optional during web dev
  }
}
