import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '../theme';
import { AppText } from './AppText';
import { Icon } from './Icon';

const DEFAULT_STEPS = ['Reading your CV…', 'Polishing your summary…', 'Turning projects into bullet points…', 'Checking no facts were added…', 'Almost there…'];

/** Gemini "thinking" state: a spinning gradient ring, pulsing sparkle, rotating status lines and shimmering placeholders. */
export function AiThinking({ steps = DEFAULT_STEPS }: { steps?: string[] }) {
  const spin = useState(() => new Animated.Value(0))[0];
  const pulse = useState(() => new Animated.Value(0))[0];
  const shimmer = useState(() => new Animated.Value(0))[0];
  const fade = useState(() => new Animated.Value(1))[0];
  const [step, setStep] = useState(0);

  useEffect(() => {
    const loops = [
      Animated.loop(Animated.timing(spin, { toValue: 1, duration: 2200, easing: Easing.linear, useNativeDriver: true })),
      Animated.loop(Animated.sequence([Animated.timing(pulse, { toValue: 1, duration: 800, useNativeDriver: true }), Animated.timing(pulse, { toValue: 0, duration: 800, useNativeDriver: true })])),
      Animated.loop(Animated.timing(shimmer, { toValue: 1, duration: 1300, easing: Easing.inOut(Easing.quad), useNativeDriver: true })),
    ];
    loops.forEach((l) => l.start());
    const t = setInterval(() => {
      Animated.timing(fade, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => {
        setStep((s) => Math.min(s + 1, steps.length - 1));
        Animated.timing(fade, { toValue: 1, duration: 250, useNativeDriver: true }).start();
      });
    }, 3200);
    return () => {
      loops.forEach((l) => l.stop());
      clearInterval(t);
    };
  }, [spin, pulse, shimmer, fade, steps.length]);

  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const shimmerX = shimmer.interpolate({ inputRange: [0, 1], outputRange: [-200, 400] });

  return (
    <View style={styles.wrap} accessibilityRole="progressbar" accessibilityLabel={`Gemini is working. ${steps[step]}`}>
      <View style={styles.orbBox}>
        <Animated.View style={[styles.ring, { transform: [{ rotate }] }]}>
          <LinearGradient colors={[colors.primary, colors.aiBlue, colors.aiPink, colors.accent]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
        </Animated.View>
        <View style={styles.core}>
          <Animated.View style={{ transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1.2] }) }] }}>
            <Icon name="sparkles" size={34} color="primary" />
          </Animated.View>
        </View>
      </View>
      <AppText variant="heading" align="center">
        Gemini is working on your CV
      </AppText>
      <Animated.View style={{ opacity: fade }}>
        <AppText variant="body" color="textMuted" align="center">
          {steps[step]}
        </AppText>
      </Animated.View>
      <View style={styles.skeletons}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={styles.card}>
            <View style={[styles.line, { width: '40%' }]} />
            <View style={[styles.line, { width: '95%' }]} />
            <View style={[styles.line, { width: '75%' }]} />
            <Animated.View pointerEvents="none" style={[styles.shine, { transform: [{ translateX: shimmerX }, { rotate: '15deg' }] }]} />
          </View>
        ))}
      </View>
      <AppText variant="caption" color="textMuted" align="center">
        Free Gemini can take up to 30 seconds.
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: spacing.lg, gap: spacing.md, alignItems: 'stretch', justifyContent: 'center' },
  orbBox: { alignSelf: 'center', width: 112, height: 112, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm },
  ring: { position: 'absolute', width: 112, height: 112, borderRadius: 56, overflow: 'hidden' },
  core: { width: 96, height: 96, borderRadius: 48, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  skeletons: { gap: spacing.sm, marginTop: spacing.sm },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: spacing.lg, gap: spacing.sm, overflow: 'hidden' },
  line: { height: 10, borderRadius: radius.pill, backgroundColor: colors.tintPurple },
  shine: { position: 'absolute', top: -20, bottom: -20, width: 80, backgroundColor: colors.aiGlow, opacity: 0.9 },
});
