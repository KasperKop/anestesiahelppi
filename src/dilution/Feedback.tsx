import { useEffect, useState, type ReactNode } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Check, X } from 'lucide-react-native';
import { ui } from '../ui/primitives';

export function Sheet({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  return (
    <Modal visible transparent animationType="fade" onRequestClose={close}>
      <View
        style={{
          flex: 1,
          justifyContent: 'flex-end',
          backgroundColor: 'rgba(19,45,64,0.38)',
        }}
      >
        <Pressable
          accessible={false}
          style={StyleSheet.absoluteFill}
          onPress={close}
        />
        <SafeAreaView
          edges={['bottom', 'left', 'right']}
          accessibilityViewIsModal
          style={s.sheet}
        >
          <View
            style={{
              width: 38,
              height: 4,
              alignSelf: 'center',
              borderRadius: 3,
              backgroundColor: '#D8E1E5',
            }}
          />
          <View style={s.row}>
            <Text accessibilityRole="header" style={[ui.title, { flex: 1 }]}>
              {title}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Sulje"
              onPress={close}
              style={s.close}
            >
              <X color="#334F5D" size={20} />
            </Pressable>
          </View>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            style={{ flexGrow: 0 }}
            contentContainerStyle={{ gap: 14, paddingBottom: 16 }}
          >
            {children}
          </ScrollView>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

export function SavedToast({
  stack,
  open,
  hide,
}: {
  stack: string;
  open: () => void;
  hide: () => void;
}) {
  const [progress] = useState(() => new Animated.Value(0));
  useEffect(() => {
    let alive = true;
    let reduced = false;
    const animate = (toValue: number) => {
      if (reduced) {
        progress.setValue(toValue);
        return;
      }
      Animated.timing(progress, {
        toValue,
        duration: toValue ? 250 : 180,
        useNativeDriver: Platform.OS !== 'web',
      }).start();
    };
    const show = (reduce: boolean) => {
      if (!alive) return;
      reduced = reduce;
      animate(1);
    };
    void AccessibilityInfo.isReduceMotionEnabled().then(show, () =>
      show(false),
    );
    if (Platform.OS === 'ios')
      AccessibilityInfo.announceForAccessibility(
        'Muistiinpano tallennettu. Omat pinot, ' + stack,
      );
    const fade = setTimeout(() => animate(0), 3320);
    const done = setTimeout(hide, 3500);
    return () => {
      alive = false;
      clearTimeout(fade);
      clearTimeout(done);
      progress.stopAnimation();
    };
  }, [progress, hide, stack]);
  return (
    <View style={s.overlay} pointerEvents="box-none">
      <Animated.View
        style={[
          s.toast,
          {
            opacity: progress,
            transform: [
              {
                translateY: progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-24, 0],
                }),
              },
              {
                scale: progress.interpolate({
                  inputRange: [0, 0.8, 1],
                  outputRange: [0.96, 1.012, 1],
                }),
              },
            ],
          },
        ]}
      >
        <View style={s.tick}>
          <Check size={22} strokeWidth={2.6} color="#176348" />
        </View>
        <View accessibilityLiveRegion="polite" style={{ flex: 1, gap: 3 }}>
          <Text style={{ fontWeight: '700', color: '#192B35' }}>
            Muistiinpano tallennettu
          </Text>
          <Text numberOfLines={2} style={ui.small}>
            Omat pinot → {stack}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Avaa tallennettu muistiinpano"
          onPress={open}
          style={{
            minWidth: 44,
            minHeight: 44,
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <Text style={ui.buttonText}>Avaa</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}
const s = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  close: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F0F4F6',
  },
  sheet: {
    width: '100%',
    maxWidth: 720,
    maxHeight: '85%',
    alignSelf: 'center',
    backgroundColor: 'white',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingTop: 12,
    paddingHorizontal: 18,
    gap: 14,
  },
  overlay: { position: 'absolute', top: 10, left: 12, right: 12, zIndex: 12 },
  toast: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    backgroundColor: 'white',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#CCE2D7',
    shadowOpacity: 0.16,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 6 },
    shadowColor: '#163340',
    elevation: 7,
  },
  tick: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E2F4EA',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
