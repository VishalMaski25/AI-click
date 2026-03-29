// Result Card Component - Displays generated clipart
import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme/colors';
import { textStyles } from '../theme/typography';
import { borderRadius, spacing, shadows } from '../theme/spacing';
import { SkeletonCard } from './SkeletonLoader';

export default function ResultCard({
  styleInfo,
  generation, // { status, imageUri, error }
  onPress,
  onDownload,
  onShare,
  onRetry,
}) {
  const [imageLoaded, setImageLoaded] = useState(false);

  if (!generation || generation.status === 'idle') {
    return <SkeletonCard style={styles.container} />;
  }

  if (generation.status === 'loading') {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <LinearGradient
          colors={styleInfo.colors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.loadingGradient}
        >
          <ActivityIndicator size="large" color="#fff" />
          <Text style={styles.loadingText}>Creating {styleInfo.name}...</Text>
          <View style={styles.loadingDots}>
            <View style={[styles.dot, styles.dot1]} />
            <View style={[styles.dot, styles.dot2]} />
            <View style={[styles.dot, styles.dot3]} />
          </View>
        </LinearGradient>
      </View>
    );
  }

  if (generation.status === 'error') {
    return (
      <View style={[styles.container, styles.errorContainer]}>
        <Text style={styles.errorIcon}>⚠️</Text>
        <Text style={styles.errorTitle}>{styleInfo.name}</Text>
        <Text style={styles.errorText} numberOfLines={2}>
          {generation.error || 'Generation failed'}
        </Text>
        {onRetry && (
          <TouchableOpacity onPress={onRetry} style={styles.retryButton}>
            <Text style={styles.retryText}>🔄 Retry</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  // Success state
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={[styles.container, styles.successContainer]}
    >
      {/* Image */}
      <View style={styles.imageWrapper}>
        {!imageLoaded && (
          <View style={styles.imagePlaceholder}>
            <ActivityIndicator color={styleInfo.colors[0]} />
          </View>
        )}
        <Image
          source={{ uri: generation.imageUri }}
          style={styles.image}
          resizeMode="cover"
          onLoad={() => setImageLoaded(true)}
        />
      </View>

      {/* Info bar */}
      <View style={styles.infoBar}>
        <View style={styles.infoLeft}>
          <Text style={styles.styleIcon}>{styleInfo.icon}</Text>
          <Text style={styles.styleName}>{styleInfo.name}</Text>
        </View>
        <View style={styles.actions}>
          {onDownload && (
            <TouchableOpacity onPress={onDownload} style={styles.actionBtn}>
              <Text style={styles.actionIcon}>💾</Text>
            </TouchableOpacity>
          )}
          {onShare && (
            <TouchableOpacity onPress={onShare} style={styles.actionBtn}>
              <Text style={styles.actionIcon}>📤</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    ...shadows.md,
  },
  // Loading state
  loadingContainer: {
    borderColor: 'transparent',
  },
  loadingGradient: {
    padding: spacing['2xl'],
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200,
    gap: spacing.md,
  },
  loadingText: {
    ...textStyles.bodySmall,
    color: 'rgba(255,255,255,0.9)',
    marginTop: spacing.sm,
  },
  loadingDots: {
    flexDirection: 'row',
    gap: 6,
    marginTop: spacing.sm,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  dot1: { opacity: 0.4 },
  dot2: { opacity: 0.6 },
  dot3: { opacity: 0.8 },
  // Error state
  errorContainer: {
    padding: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200,
    gap: spacing.sm,
    borderColor: colors.errorDark,
    backgroundColor: 'rgba(239, 68, 68, 0.05)',
  },
  errorIcon: {
    fontSize: 32,
  },
  errorTitle: {
    ...textStyles.buttonSmall,
    color: colors.text,
  },
  errorText: {
    ...textStyles.caption,
    color: colors.errorLight,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: spacing.sm,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  retryText: {
    ...textStyles.buttonSmall,
    color: colors.text,
    fontSize: 12,
  },
  // Success state
  successContainer: {
    borderColor: colors.borderLight,
  },
  imageWrapper: {
    aspectRatio: 1,
    backgroundColor: colors.backgroundTertiary,
  },
  imagePlaceholder: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  infoBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.card,
  },
  infoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  styleIcon: {
    fontSize: 16,
  },
  styleName: {
    ...textStyles.bodySmall,
    color: colors.text,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  actionBtn: {
    padding: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  actionIcon: {
    fontSize: 16,
  },
});
