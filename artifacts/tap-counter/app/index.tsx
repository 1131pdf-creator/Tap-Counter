import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  FlatList,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import colorTokens from '@/constants/colors';
import {
  HistoryItem,
  TapCounterProvider,
  useTapCounter,
} from '@/context/TapCounterContext';

type AppColors = typeof colorTokens.dark;
type ModalName = 'history' | 'settings' | 'about' | null;

function IconButton({
  icon,
  label,
  onPress,
  colors,
  active = false,
}: {
  icon: React.ComponentProps<typeof Feather>['name'];
  label: string;
  onPress: () => void;
  colors: AppColors;
  active?: boolean;
}) {
  return (
    <Pressable
      accessibilityLabel={label}
      testID={`button-${label.toLowerCase().replaceAll(' ', '-')}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.iconButton,
        { backgroundColor: active ? colors.secondary : colors.card },
        pressed && styles.pressed,
      ]}
    >
      <Feather
        name={icon}
        size={20}
        color={active ? colors.accent : colors.foreground}
      />
    </Pressable>
  );
}

function Menu({
  colors,
  onClose,
  onSelect,
}: {
  colors: AppColors;
  onClose: () => void;
  onSelect: (name: Exclude<ModalName, null>) => void;
}) {
  const items: {
    name: Exclude<ModalName, null>;
    label: string;
    icon: React.ComponentProps<typeof Feather>['name'];
  }[] = [
    { name: 'history', label: 'History', icon: 'clock' },
    { name: 'settings', label: 'Settings', icon: 'sliders' },
    { name: 'about', label: 'About', icon: 'info' },
  ];

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.menuLayer}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={[styles.menuCard, { backgroundColor: colors.card }]}>
          {items.map((item) => (
            <Pressable
              key={item.name}
              onPress={() => {
                onClose();
                onSelect(item.name);
              }}
              style={({ pressed }) => [
                styles.menuItem,
                { borderBottomColor: colors.border },
                pressed && { backgroundColor: colors.secondary },
              ]}
            >
              <Feather name={item.icon} size={18} color={colors.accent} />
              <Text style={[styles.menuText, { color: colors.foreground }]}>
                {item.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    </Modal>
  );
}

function ResetConfirmationDialog({
  visible,
  colors,
  onCancel,
  onConfirm,
}: {
  visible: boolean;
  colors: AppColors;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.resetDialogOverlay}>
        <View
          style={[
            styles.resetDialogCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.resetDialogTitle, { color: colors.foreground }]}>
            Reset Counter
          </Text>
          <Text style={[styles.resetDialogMessage, { color: colors.mutedForeground }]}>
            Are you sure you want to reset the tap count?
          </Text>
          <View style={styles.resetDialogActions}>
            <Pressable
              accessibilityLabel="Cancel reset"
              testID="button-cancel-reset"
              onPress={onCancel}
              style={({ pressed }) => [
                styles.resetDialogButton,
                { backgroundColor: colors.secondary },
                pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.resetDialogCancelText, { color: colors.foreground }]}>
                Cancel
              </Text>
            </Pressable>
            <Pressable
              accessibilityLabel="Confirm reset"
              testID="button-confirm-reset"
              onPress={onConfirm}
              style={({ pressed }) => [
                styles.resetDialogButton,
                { backgroundColor: colors.accent },
                pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.resetDialogConfirmText, { color: colors.accentForeground }]}>
                Reset
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function Sheet({
  visible,
  title,
  colors,
  onClose,
  children,
}: {
  visible: boolean;
  title: string;
  colors: AppColors;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View
        style={[
          styles.sheet,
          { backgroundColor: colors.background, paddingTop: insets.top },
        ]}
      >
        <View style={styles.sheetHeader}>
          <Pressable
            accessibilityLabel="Close"
            onPress={onClose}
            style={({ pressed }) => [styles.closeButton, pressed && styles.pressed]}
          >
            <Feather name="chevron-left" size={23} color={colors.foreground} />
          </Pressable>
          <Text style={[styles.sheetTitle, { color: colors.foreground }]}>
            {title}
          </Text>
          <View style={styles.headerSpacer} />
        </View>
        {children}
      </View>
    </Modal>
  );
}

function HistorySheet({
  visible,
  colors,
  onClose,
}: {
  visible: boolean;
  colors: AppColors;
  onClose: () => void;
}) {
  const { history, deleteHistoryItem, clearHistory } = useTapCounter();
  const insets = useSafeAreaInsets();

  const clearAll = () => {
    if (history.length === 0) return;
    Alert.alert('Clear history?', 'All saved sessions will be removed.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear all', style: 'destructive', onPress: clearHistory },
    ]);
  };

  const renderItem = ({ item }: { item: HistoryItem }) => (
    <View
      style={[
        styles.historyRow,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View style={styles.historyIcon}>
        <MaterialCommunityIcons
          name="gesture-tap"
          size={20}
          color={colors.accent}
        />
      </View>
      <View style={styles.historyDetails}>
        <Text style={[styles.historyCount, { color: colors.foreground }]}>
          {item.count.toLocaleString()} taps
        </Text>
        <Text style={[styles.historyMeta, { color: colors.mutedForeground }]}>
          {item.date}  ·  {item.time}
        </Text>
      </View>
      <Pressable
        accessibilityLabel={`Delete session from ${item.date}`}
        onPress={() =>
          Alert.alert('Delete session?', 'This saved session will be removed.', [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Delete',
              style: 'destructive',
              onPress: () => deleteHistoryItem(item.id),
            },
          ])
        }
        style={({ pressed }) => [styles.deleteButton, pressed && styles.pressed]}
      >
        <Feather name="trash-2" size={17} color={colors.mutedForeground} />
      </Pressable>
    </View>
  );

  return (
    <Sheet visible={visible} title="History" colors={colors} onClose={onClose}>
      <View style={styles.sheetContent}>
        <View style={styles.historyIntro}>
          <View>
            <Text style={[styles.eyebrow, { color: colors.accent }]}>
              YOUR SESSIONS
            </Text>
            <Text style={[styles.sectionHeading, { color: colors.foreground }]}>
              Every tap, remembered.
            </Text>
          </View>
          {history.length > 0 && (
            <Pressable
              accessibilityLabel="Clear all history"
              onPress={clearAll}
              style={({ pressed }) => [pressed && styles.pressed]}
            >
              <Text style={[styles.clearText, { color: colors.destructive }]}>
                Clear all
              </Text>
            </Pressable>
          )}
        </View>
        <FlatList
          data={history}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          scrollEnabled={history.length > 0}
          contentContainerStyle={[
            styles.historyList,
            { paddingBottom: insets.bottom + 24 },
          ]}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <View style={[styles.emptyIcon, { backgroundColor: colors.card }]}>
                <Feather name="clock" size={25} color={colors.mutedForeground} />
              </View>
              <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
                No sessions yet
              </Text>
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                Reset your counter after a round of tapping to save it here.
              </Text>
            </View>
          }
        />
      </View>
    </Sheet>
  );
}

function SettingsSheet({
  visible,
  colors,
  onClose,
}: {
  visible: boolean;
  colors: AppColors;
  onClose: () => void;
}) {
  const {
    settings,
    setVibrationEnabled,
    setAnimationEnabled,
    setDarkMode,
  } = useTapCounter();

  const rows = [
    {
      label: 'Vibration',
      description: 'A light haptic response on every tap',
      icon: 'smartphone' as const,
      value: settings.vibrationEnabled,
      onChange: setVibrationEnabled,
    },
    {
      label: 'Tap animation',
      description: 'Scale and ripple feedback on every tap',
      icon: 'zap' as const,
      value: settings.animationEnabled,
      onChange: setAnimationEnabled,
    },
    {
      label: 'Dark mode',
      description: 'Keep the counter easy on your eyes',
      icon: 'moon' as const,
      value: settings.darkMode,
      onChange: setDarkMode,
    },
  ];

  return (
    <Sheet visible={visible} title="Settings" colors={colors} onClose={onClose}>
      <ScrollView
        contentContainerStyle={styles.sheetContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.eyebrow, { color: colors.accent }]}>PREFERENCES</Text>
        <Text style={[styles.sectionHeading, { color: colors.foreground }]}>
          Make it yours.
        </Text>
        <View
          style={[
            styles.settingsCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          {rows.map((row, index) => (
            <View
              key={row.label}
              style={[
                styles.settingRow,
                index !== rows.length - 1 && {
                  borderBottomWidth: StyleSheet.hairlineWidth,
                  borderBottomColor: colors.border,
                },
              ]}
            >
              <View style={[styles.settingIcon, { backgroundColor: colors.secondary }]}>
                <Feather name={row.icon} size={18} color={colors.accent} />
              </View>
              <View style={styles.settingCopy}>
                <Text style={[styles.settingLabel, { color: colors.foreground }]}>
                  {row.label}
                </Text>
                <Text
                  style={[styles.settingDescription, { color: colors.mutedForeground }]}
                >
                  {row.description}
                </Text>
              </View>
              <Switch
                accessibilityLabel={row.label}
                value={row.value}
                onValueChange={row.onChange}
                trackColor={{ false: colors.muted, true: colors.accent }}
                thumbColor={row.value ? colors.primaryForeground : colors.mutedForeground}
                ios_backgroundColor={colors.muted}
              />
            </View>
          ))}
        </View>
        <Text style={[styles.settingsNote, { color: colors.mutedForeground }]}>
          Your preferences are saved on this device and work completely offline.
        </Text>
      </ScrollView>
    </Sheet>
  );
}

function AboutSheet({
  visible,
  colors,
  onClose,
}: {
  visible: boolean;
  colors: AppColors;
  onClose: () => void;
}) {
  return (
    <Sheet visible={visible} title="About" colors={colors} onClose={onClose}>
      <View style={styles.aboutContent}>
        <View style={[styles.aboutLogo, { backgroundColor: colors.card }]}>
          <MaterialCommunityIcons name="gesture-tap" size={38} color={colors.accent} />
        </View>
        <Text style={[styles.aboutName, { color: colors.foreground }]}>
          Tap Counter
        </Text>
        <Text style={[styles.aboutVersion, { color: colors.mutedForeground }]}>
          Version 1.0
        </Text>
        <Text style={[styles.aboutDescription, { color: colors.mutedForeground }]}>
          A focused, fast counter for the moments when every tap matters.
        </Text>
        <View style={[styles.aboutRule, { backgroundColor: colors.border }]} />
        <Text style={[styles.aboutFooter, { color: colors.mutedForeground }]}>
          Built for simplicity. Designed to stay out of your way.
        </Text>
      </View>
    </Sheet>
  );
}

function CounterScreen() {
  const insets = useSafeAreaInsets();
  const {
    count,
    settings,
    isHydrated,
    increment,
    resetCounter,
  } = useTapCounter();
  const [locked, setLocked] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [openModal, setOpenModal] = useState<ModalName>(null);
  const [resetDialogVisible, setResetDialogVisible] = useState(false);
  const scale = useRef(new Animated.Value(1)).current;
  const ripple = useRef(new Animated.Value(0)).current;
  const previousCount = useRef(count);
  const colors: AppColors = settings.darkMode ? colorTokens.dark : colorTokens.light;

  useEffect(() => {
    if (previousCount.current === count) return;
    previousCount.current = count;
    if (!settings.animationEnabled) return;
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.94, duration: 70, useNativeDriver: true }),
      Animated.spring(scale, {
        toValue: 1,
        friction: 5,
        tension: 150,
        useNativeDriver: true,
      }),
    ]).start();
  }, [count, scale, settings.animationEnabled]);

  const handleTap = () => {
    if (locked || !isHydrated) return;
    increment();
    if (settings.vibrationEnabled) {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    if (settings.animationEnabled) {
      ripple.setValue(0);
      Animated.timing(ripple, {
        toValue: 1,
        duration: 520,
        useNativeDriver: true,
      }).start();
    }
  };

  const handleReset = () => {
    setResetDialogVisible(true);
  };

  const confirmReset = () => {
    resetCounter();
    setResetDialogVisible(false);
  };

  const rippleOpacity = ripple.interpolate({
    inputRange: [0, 0.18, 0.7, 1],
    outputRange: [0, 0.44, 0.16, 0],
  });
  const rippleScale = ripple.interpolate({
    inputRange: [0, 1],
    outputRange: [0.55, 1.32],
  });

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <StatusBar
        barStyle={settings.darkMode ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />
      <Pressable
        testID="tap-area"
        accessibilityLabel={locked ? 'Counter locked' : 'Tap anywhere to count'}
        onPress={handleTap}
        style={styles.tapArea}
      >
        <View pointerEvents="none" style={styles.counterStage}>
          <View style={styles.counterWrap}>
            <Animated.View
              style={[
                styles.ripple,
                {
                  borderColor: colors.accent,
                  opacity: rippleOpacity,
                  transform: [{ scale: rippleScale }],
                },
              ]}
            />
            <Text style={[styles.counterLabel, { color: colors.mutedForeground }]}>
              {locked ? 'COUNTER LOCKED' : 'TOTAL TAPS'}
            </Text>
            <Animated.Text
              accessibilityLabel={`${count} taps`}
              style={[
                styles.counter,
                { color: colors.foreground, transform: [{ scale }] },
              ]}
            >
              {count.toLocaleString()}
            </Animated.Text>
            <View style={styles.tapHint}>
              <View
                style={[
                  styles.tapDot,
                  { backgroundColor: locked ? colors.muted : colors.accent },
                ]}
              />
              <Text style={[styles.tapHintText, { color: colors.mutedForeground }]}>
                {locked ? 'Unlock to continue' : 'Tap anywhere'}
              </Text>
            </View>
          </View>
        </View>

        <View style={[styles.bottomHint, { paddingBottom: insets.bottom + 18 }]}>
          <View style={[styles.bottomLine, { backgroundColor: colors.border }]} />
          <Text style={[styles.sessionHint, { color: colors.mutedForeground }]}>
            RESET TO SAVE SESSION
          </Text>
        </View>
      </Pressable>
      <View
        pointerEvents="box-none"
        style={[styles.topBar, { paddingTop: insets.top + 8 }]}
      >
        <IconButton
          icon="rotate-ccw"
          label="Reset"
          onPress={handleReset}
          colors={colors}
        />
        <View style={styles.topBarRight}>
          <IconButton
            icon={locked ? 'lock' : 'unlock'}
            label={locked ? 'Unlock' : 'Lock'}
            onPress={() => setLocked((value) => !value)}
            colors={colors}
            active={locked}
          />
          <Pressable
            accessibilityLabel="Open menu"
            testID="button-open-menu"
            onPress={() => setMenuVisible(true)}
            style={({ pressed }) => [styles.moreButton, pressed && styles.pressed]}
          >
            <Feather name="more-vertical" size={23} color={colors.foreground} />
          </Pressable>
        </View>
      </View>

      <ResetConfirmationDialog
        visible={resetDialogVisible}
        colors={colors}
        onCancel={() => setResetDialogVisible(false)}
        onConfirm={confirmReset}
      />
      {menuVisible && (
        <Menu
          colors={colors}
          onClose={() => setMenuVisible(false)}
          onSelect={setOpenModal}
        />
      )}
      <HistorySheet
        visible={openModal === 'history'}
        colors={colors}
        onClose={() => setOpenModal(null)}
      />
      <SettingsSheet
        visible={openModal === 'settings'}
        colors={colors}
        onClose={() => setOpenModal(null)}
      />
      <AboutSheet
        visible={openModal === 'about'}
        colors={colors}
        onClose={() => setOpenModal(null)}
      />
    </View>
  );
}

export default function Index() {
  return (
    <TapCounterProvider>
      <CounterScreen />
    </TapCounterProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, position: 'relative' },
  tapArea: { ...StyleSheet.absoluteFillObject },
  counterStage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 20,
    elevation: 20,
    paddingHorizontal: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  topBarRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  resetDialogOverlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
  },
  resetDialogCard: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 22,
    paddingTop: 24,
    paddingBottom: 18,
  },
  resetDialogTitle: {
    fontFamily: 'Inter_700Bold',
    fontSize: 21,
    letterSpacing: -0.3,
  },
  resetDialogMessage: {
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    lineHeight: 22,
    marginTop: 10,
  },
  resetDialogActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 24,
  },
  resetDialogButton: {
    minWidth: 92,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  resetDialogCancelText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
  },
  resetDialogConfirmText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 14,
  },
  iconButton: {
    width: 46,
    height: 46,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreButton: {
    width: 38,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.66, transform: [{ scale: 0.96 }] },
  counterWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 260,
  },
  ripple: {
    position: 'absolute',
    width: 210,
    height: 210,
    borderWidth: 1.5,
    borderRadius: 105,
  },
  counterLabel: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
    letterSpacing: 2.5,
    marginBottom: 12,
  },
  counter: {
    fontFamily: 'Inter_700Bold',
    fontSize: 78,
    lineHeight: 88,
    letterSpacing: -3,
  },
  tapHint: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 20 },
  tapDot: { width: 6, height: 6, borderRadius: 3 },
  tapHintText: { fontFamily: 'Inter_500Medium', fontSize: 14 },
  bottomHint: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    gap: 11,
  },
  bottomLine: { width: 28, height: 2, borderRadius: 2 },
  sessionHint: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 10,
    letterSpacing: 2,
  },
  menuLayer: { flex: 1, alignItems: 'flex-end', paddingTop: 72, paddingRight: 16 },
  menuCard: {
    width: 174,
    borderRadius: 18,
    paddingVertical: 5,
    shadowColor: '#000000',
    shadowOpacity: 0.28,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  menuItem: {
    height: 48,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  menuText: { fontFamily: 'Inter_500Medium', fontSize: 15 },
  sheet: { flex: 1 },
  sheetHeader: {
    minHeight: 66,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  closeButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSpacer: { width: 42 },
  sheetTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 17 },
  sheetContent: { flex: 1, paddingHorizontal: 20, paddingTop: 18 },
  historyIntro: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 20,
  },
  eyebrow: { fontFamily: 'Inter_600SemiBold', fontSize: 10, letterSpacing: 2 },
  sectionHeading: { fontFamily: 'Inter_700Bold', fontSize: 25, letterSpacing: -0.6, marginTop: 7 },
  clearText: { fontFamily: 'Inter_600SemiBold', fontSize: 13, paddingBottom: 2 },
  historyList: { gap: 10 },
  historyRow: {
    minHeight: 76,
    borderRadius: 17,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
  },
  historyIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#162A33',
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyDetails: { flex: 1, marginLeft: 12 },
  historyCount: { fontFamily: 'Inter_600SemiBold', fontSize: 15 },
  historyMeta: { fontFamily: 'Inter_400Regular', fontSize: 12, marginTop: 5 },
  deleteButton: { padding: 12 },
  emptyState: { alignItems: 'center', paddingTop: 80, paddingHorizontal: 30 },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  emptyTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 17 },
  emptyText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 8,
  },
  settingsCard: { borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, marginTop: 20 },
  settingRow: {
    minHeight: 84,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingCopy: { flex: 1, marginHorizontal: 12 },
  settingLabel: { fontFamily: 'Inter_600SemiBold', fontSize: 15 },
  settingDescription: { fontFamily: 'Inter_400Regular', fontSize: 12, marginTop: 4 },
  settingsNote: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 17,
    paddingHorizontal: 4,
  },
  aboutContent: { alignItems: 'center', paddingHorizontal: 30, paddingTop: 84 },
  aboutLogo: {
    width: 94,
    height: 94,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 22,
  },
  aboutName: { fontFamily: 'Inter_700Bold', fontSize: 27, letterSpacing: -0.7 },
  aboutVersion: { fontFamily: 'Inter_500Medium', fontSize: 13, marginTop: 8 },
  aboutDescription: {
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    lineHeight: 23,
    textAlign: 'center',
    marginTop: 30,
  },
  aboutRule: { width: 38, height: 2, borderRadius: 2, marginVertical: 30 },
  aboutFooter: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },
});