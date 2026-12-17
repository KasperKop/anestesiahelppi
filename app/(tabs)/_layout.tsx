import { Tabs } from 'expo-router';
import { Platform, Pressable, Text, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon } from '@/src/ui/Icon';
import { useKeyboardVisible } from '@/src/ui/useKeyboardVisible';
import { colors } from '@/src/theme/tokens';

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const keyboard = useKeyboardVisible();
  return (
    <Tabs
      initialRouteName="index"
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.canvas },
      }}
      tabBar={({ state, navigation }) =>
        keyboard ? null : (
          <View
            accessibilityRole="tablist"
            style={[
              {
                flexDirection: 'row',
                backgroundColor: '#FFFFFF',
                borderTopWidth: 1,
                borderColor: '#C2D5DC',
                paddingBottom: insets.bottom,
              },
              Platform.OS === 'web' &&
                ({
                  paddingBottom: 'env(safe-area-inset-bottom, 0px)',
                } as unknown as ViewStyle),
            ]}
          >
            {state.routes.map((route, index) => {
              if (route.name === 'weight-card') return null;
              const selected = state.index === index;
              const active =
                selected ||
                (route.name === 'index' &&
                  state.routes[state.index].name === 'weight-card');
              const home = route.name === 'index';
              const settings = route.name === 'settings';
              const calculator = route.name === 'calculator';
              const label = calculator
                ? 'Laskuri'
                : home
                  ? 'Etusivu'
                  : settings
                    ? 'Asetukset'
                    : 'Omat pinot';
              return (
                <Pressable
                  key={route.key}
                  accessibilityRole="tab"
                  accessibilityLabel={label}
                  accessibilityState={{ selected: active }}
                  {...(Platform.OS === 'web' && active
                    ? { 'aria-current': 'page' as const }
                    : {})}
                  onPress={() => {
                    const event = navigation.emit({
                      type: 'tabPress',
                      target: route.key,
                      canPreventDefault: true,
                    });
                    if (!selected && !event.defaultPrevented)
                      navigation.navigate(route.name);
                  }}
                  style={({ pressed }) => ({
                    flex: 1,
                    minHeight: 64,
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 4,
                    gap: 4,
                    backgroundColor: pressed ? '#EAF6FC' : '#FFFFFF',
                  })}
                >
                  <View
                    style={{
                      paddingHorizontal: 16,
                      paddingVertical: 4,
                      borderRadius: 24,
                      backgroundColor: active ? '#D9EFF8' : 'transparent',
                    }}
                  >
                    <Icon
                      name={
                        calculator
                          ? 'calculator'
                          : home
                            ? 'home'
                            : settings
                              ? 'settings'
                              : 'heart'
                      }
                      color={active ? '#136489' : '#505B64'}
                      filled={active}
                    />
                  </View>
                  <Text
                    style={{
                      fontSize: 13,
                      lineHeight: 20,
                      fontWeight: active ? '700' : '500',
                      color: active ? '#136489' : '#505B64',
                      textAlign: 'center',
                    }}
                  >
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )
      }
    >
      <Tabs.Screen name="saved" options={{ title: 'Omat pinot' }} />
      <Tabs.Screen name="index" options={{ title: 'Etusivu' }} />
      <Tabs.Screen name="calculator" options={{ title: 'Laskuri' }} />
      <Tabs.Screen name="settings" options={{ title: 'Asetukset' }} />
      <Tabs.Screen
        name="weight-card"
        options={{ href: null, title: 'Painokortti' }}
      />
    </Tabs>
  );
}
