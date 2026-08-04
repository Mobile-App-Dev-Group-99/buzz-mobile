import { ScrollView, type ScrollViewProps } from 'react-native';
import { useTabBarVisibility } from '../context/TabBarVisibilityContext';

export function TabBarAwareScrollView({ onScroll, showsVerticalScrollIndicator, ...props }: ScrollViewProps) {
  const { handleScroll } = useTabBarVisibility();
  return (
    <ScrollView
      onScroll={handleScroll}
      scrollEventThrottle={16}
      showsVerticalScrollIndicator={false}
      {...props}
    />
  );
}
