import { useState } from 'react';
import { Tabs } from 'expo-router';
import { DockContext } from '@/src/ui/useDockScroll';
import { useKeyboardVisible } from '@/src/ui/useKeyboardVisible';
import { colors } from '@/src/theme/tokens';
import { FloatingDock } from '@/src/ui/FloatingDock';

export default function TabLayout() {
  const [compact, setCompact] = useState(false);
  const keyboard = useKeyboardVisible();
  return (
    <DockContext.Provider value={setCompact}>
      <Tabs
        screenListeners={{ focus: () => setCompact(false) }}
        screenOptions={{
          headerShown: false,
          animation: 'shift',
          sceneStyle: { backgroundColor: colors.canvas },
        }}
        tabBar={({ state, emitter, navigateToTab }) =>
          keyboard ? null : (
            <FloatingDock
              compact={compact}
              index={
                state.routes[state.index].name === 'weight-card'
                  ? 1
                  : state.index
              }
              onSelect={(slot) => {
                const route = state.routes[slot];
                if (!route || route.name === 'weight-card') return;
                const event = emitter.emit({
                  type: 'tabPress',
                  target: route.key,
                  canPreventDefault: true,
                });
                if (state.index !== slot && !event.defaultPrevented)
                  navigateToTab(route.key);
              }}
            />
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
    </DockContext.Provider>
  );
}
