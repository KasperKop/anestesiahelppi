import { SwipeScreen } from '@/src/ui/SwipeScreen';
import { useDockScroll, useDockPadding } from '@/src/ui/useDockScroll';
import { useCallback, useState, useRef } from 'react';
import { useSettings } from '@/src/settings/context';
import { router } from 'expo-router';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PrototypeNotice } from '@/src/components/PrototypeNotice';
import { WeightSelector } from '@/src/components/WeightSelector';
import { ChatPanel, type HomePanel } from '@/src/chat/ChatPanel';
import { ui } from '@/src/ui/primitives';
import { Icon } from '@/src/ui/Icon';
import { useKeyboardVisible } from '@/src/ui/useKeyboardVisible';
export default function HomeScreen() {
  const onDockScroll = useDockScroll();
  const dockPadding = useDockPadding();
  const keyboard = useKeyboardVisible();
  const [panel, setPanel] = useState<HomePanel>(null);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const changePanel = useCallback((next: HomePanel) => {
    if (!next) Keyboard.dismiss();
    setPanel(next);
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, []);
  const { weight, setWeight } = useSettings();
  return (
    <SwipeScreen
      path="/"
      onSwipeBack={panel ? () => changePanel(null) : undefined}
    >
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            onScroll={onDockScroll}
            scrollEventThrottle={16}
            ref={scroll}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[
              ui.page,
              { padding: 16, gap: 16 },
              dockPadding,
            ]}
          >
            {!panel && (
              <View style={{ gap: 16 }}>
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <Text
                    accessibilityRole="header"
                    style={{
                      color: '#12668A',
                      fontSize: 23,
                      fontWeight: '800',
                      letterSpacing: -0.6,
                    }}
                  >
                    Anestesiahelppi
                  </Text>
                  <Text
                    style={{
                      color: '#106589',
                      fontWeight: '700',
                      backgroundColor: '#e4f2f8',
                      borderRadius: 22,
                      paddingHorizontal: 10,
                      paddingVertical: 5,
                      fontSize: 12,
                    }}
                  >
                    Demo
                  </Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {(
                    [
                      {
                        title: 'Elvytys',
                        icon: 'activity',
                        path: '/resuscitation',
                      },
                      {
                        title: 'Hätätilanteet',
                        icon: 'alert',
                        path: '/emergencies',
                      },
                    ] as const
                  ).map((item) => (
                    <Pressable
                      key={item.path}
                      accessibilityRole="button"
                      accessibilityLabel={item.title}
                      onPress={() => router.push(item.path)}
                      style={({ pressed }) => ({
                        flex: 1,
                        minWidth: 0,
                        minHeight: 44,
                        paddingHorizontal: 8,
                        paddingVertical: 8,
                        borderRadius: 12,
                        backgroundColor: pressed ? '#8F1C13' : '#ae2b21',
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8,
                      })}
                    >
                      <Icon name={item.icon} size={20} color="#FFFFFF" />
                      <Text
                        style={{
                          flexShrink: 1,
                          color: '#FFFFFF',
                          fontWeight: '700',
                          fontSize: 14,
                        }}
                      >
                        {item.title}
                      </Text>
                    </Pressable>
                  ))}
                </View>
                <View style={{ gap: 8, paddingTop: 16 }}>
                  <Text
                    style={{
                      textAlign: 'center',
                      color: '#454B52',
                      fontSize: 17,
                      fontWeight: '600',
                    }}
                  >
                    Valitse paino
                  </Text>
                  <WeightSelector
                    selectedWeight={weight}
                    onWeightChange={setWeight}
                    onConfirm={(weight) =>
                      router.push({
                        pathname: '/weight-card',
                        params: { weight },
                      })
                    }
                  />
                </View>
              </View>
            )}
            <ChatPanel tab={panel} onTabChange={changePanel} />

            {!keyboard && <PrototypeNotice />}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SwipeScreen>
  );
}
