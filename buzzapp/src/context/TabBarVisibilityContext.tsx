import React, { createContext, useContext, useRef } from 'react';
import { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import { useSharedValue, withSpring, type SharedValue } from 'react-native-reanimated';

interface TabBarVisibilityContextType {
  tabBarTranslateY: SharedValue<number>;
  handleScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  showTabBar: () => void;
}

const TabBarVisibilityContext = createContext<TabBarVisibilityContextType>({
  tabBarTranslateY: { value: 0 } as SharedValue<number>,
  handleScroll: () => {},
  showTabBar: () => {},
});

export function TabBarVisibilityProvider({ children }: { children: React.ReactNode }) {
  const tabBarTranslateY = useSharedValue(0);
  const lastScrollY = useRef(0);
  const isVisible = useRef(true);

  const showTabBar = () => {
    if (!isVisible.current) {
      isVisible.current = true;
      tabBarTranslateY.value = withSpring(0, { damping: 24, stiffness: 250 });
    }
  };

  const hideTabBar = () => {
    if (isVisible.current) {
      isVisible.current = false;
      tabBarTranslateY.value = withSpring(140, { damping: 24, stiffness: 250 });
    }
  };

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const currentY = event.nativeEvent.contentOffset.y;
    const diff = currentY - lastScrollY.current;

    if (diff > 10 && currentY > 50) {
      hideTabBar();
    } else if (diff < -10 || currentY < 20) {
      showTabBar();
    }

    lastScrollY.current = currentY;
  };

  return (
    <TabBarVisibilityContext.Provider value={{ tabBarTranslateY, handleScroll, showTabBar }}>
      {children}
    </TabBarVisibilityContext.Provider>
  );
}

export function useTabBarVisibility() {
  return useContext(TabBarVisibilityContext);
}
