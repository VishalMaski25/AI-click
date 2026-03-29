// Skeleton Loader Component
import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { colors } from '../theme/colors';
import { borderRadius } from '../theme/spacing';

export default function SkeletonLoader({
  width = '100%',
  height = 200,
  borderRadiusValue = borderRadius.lg,
  style,
}) {
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: 1200,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, []);

  const opacity = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <View style={[styles.container, { width, height, borderRadius: borderRadiusValue }, style]}>
      <Animated.View
        style={[
          styles.shimmer,
          {
            opacity,
            borderRadius: borderRadiusValue,
          },
        ]}
      />
      {/* Decorative lines to make it look like content */}
      <View style={styles.linesContainer}>
        <View style={[styles.line, { width: '60%' }]} />
        <View style={[styles.line, { width: '40%' }]} />
      </View>
    </View>
  );
}

// Card-shaped skeleton for the generation results
export function SkeletonCard({ style }) {
  return (
    <View style={[styles.card, style]}>
      <SkeletonLoader height={160} borderRadiusValue={borderRadius.md} />
      <View style={styles.cardContent}>
        <SkeletonLoader height={14} width="70%" borderRadiusValue={4} style={{ marginTop: 12 }} />
        <SkeletonLoader height={10} width="50%" borderRadiusValue={4} style={{ marginTop: 8 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    overflow: 'hidden',
    position: 'relative',
  },
  shimmer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.surfaceHover,
  },
  linesContainer: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    gap: 8,
  },
  line: {
    height: 8,
    backgroundColor: colors.backgroundTertiary,
    borderRadius: 4,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardContent: {
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
});
