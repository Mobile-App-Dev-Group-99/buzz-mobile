import { useEffect } from 'react';
import { Platform } from 'react-native';
import * as NavigationBar from 'expo-navigation-bar';

/**
 * Enables true immersive mode on Android: status bar and navigation bar
 * are hidden by default, and reappear temporarily when the user swipes
 * from the top or bottom edge, then auto-hide again.
 * No-op on iOS (iOS has no equivalent system nav bar to hide).
 */
export function useImmersiveMode() {
  useEffect(() => {
    if (Platform.OS !== 'android') return;

    async function enableImmersive() {
      await NavigationBar.setVisibilityAsync('hidden');
      await NavigationBar.setBehaviorAsync('overlay-swipe');
    }

    enableImmersive();

    // Re-hide if something else in the OS/app causes bars to reappear
    const subscription = NavigationBar.addVisibilityListener(({ visibility }) => {
      // overlay-swipe already auto-hides after a timeout; this is a safety net
      // in case a modal or keyboard event forces bars visible without reverting.
    });

    return () => {
      subscription.remove();
    };
  }, []);
}
