import { FlatList, type FlatListProps } from 'react-native';
import { useTabBarVisibility } from '../context/TabBarVisibilityContext';

export function TabBarAwareFlatList<T>(props: FlatListProps<T>) {
  const { handleScroll } = useTabBarVisibility();
  return (
    <FlatList
      onScroll={handleScroll}
      scrollEventThrottle={16}
      showsVerticalScrollIndicator={false}
      {...props}
    />
  );
}
