import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, radius, shadow, spacing } from '../theme';
import { AppText } from './AppText';
import { Icon } from './Icon';

/** Gradient call-to-action for AI features, with a slow shimmer and a twinkling sparkle. */
export function AiButton({ title, subtitle, onPress, style }: { title: string; subtitle?: string; onPress: () => void; style?: StyleProp<ViewStyle> }) {
  const shimmer = useState(() => new Animated.Value(0))[0];
  const twinkle = useState(() => new Animated.Value(0))[0];
  useEffect(() => {
    const a = Animated.loop(Animated.sequence([Animated.timing(shimmer, { toValue: 1, duration: 1800, easing: Easing.inOut(Easing.quad), useNativeDriver: true }), Animated.delay(1400), Animated.timing(shimmer, { toValue: 0, duration: 0, useNativeDriver: true })]));
    const b = Animated.loop(Animated.sequence([Animated.timing(twinkle, { toValue: 1, duration: 900, useNativeDriver: true }), Animated.timing(twinkle, { toValue: 0, duration: 900, useNativeDriver: true })]));
    a.start();
    b.start();
    return () => {
      a.stop();
      b.stop();
    };
  }, [shimmer, twinkle]);

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={title} onPress={onPress} style={({ pressed }) => [styles.wrap, shadow, { transform: [{ scale: pressed ? 0.98 : 1 }] }, style]}>
      <LinearGradient colors={[colors.primary, colors.aiBlue, colors.aiPink]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.grad}>
        <Animated.View pointerEvents="none" style={[styles.shine, { transform: [{ translateX: shimmer.interpolate({ inputRange: [0, 1], outputRange: [-160, 420] }) }, { rotate: '20deg' }] }]} />
        <View style={styles.iconTile}>
          <Animated.View style={{ transform: [{ scale: twinkle.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1.15] }) }, { rotate: twinkle.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '15deg'] }) }] }}>
            <Icon name="sparkles" size={20} color="textOnPrimary" />
          </Animated.View>
        </View>
        <View style={styles.text}>
          <AppText variant="subheading" color="textOnPrimary">
            {title}
          </AppText>
          {subtitle ? (
            <AppText variant="caption" color="textOnPrimaryMuted">
              {subtitle}
            </AppText>
          ) : null}
        </View>
        <Icon name="arrow-forward" size={18} color="textOnPrimary" />
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { borderRadius: radius.lg, overflow: 'hidden' },
  grad: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.lg, minHeight: 64, overflow: 'hidden' },
  shine: { position: 'absolute', top: -40, bottom: -40, width: 60, backgroundColor: colors.aiGlow },
  iconTile: { width: 38, height: 38, borderRadius: radius.md, backgroundColor: colors.onPrimaryTile, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 2 },
});
