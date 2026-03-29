// Gradient Button Component
import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme/colors';
import { textStyles } from '../theme/typography';
import { borderRadius, spacing } from '../theme/spacing';

export default function GradientButton({
  title,
  onPress,
  gradient = colors.gradientPrimary,
  disabled = false,
  loading = false,
  icon = null,
  size = 'large', // 'small', 'medium', 'large'
  variant = 'filled', // 'filled', 'outline'
  style,
  textStyle,
}) {
  const sizeStyles = {
    small: { paddingVertical: spacing.sm, paddingHorizontal: spacing.base, borderRadius: borderRadius.md },
    medium: { paddingVertical: spacing.md, paddingHorizontal: spacing.xl, borderRadius: borderRadius.lg },
    large: { paddingVertical: spacing.base, paddingHorizontal: spacing['2xl'], borderRadius: borderRadius.xl },
  };

  const textSizeStyles = {
    small: textStyles.buttonSmall,
    medium: textStyles.button,
    large: textStyles.button,
  };

  if (variant === 'outline') {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={disabled || loading}
        activeOpacity={0.7}
        style={[
          styles.outlineButton,
          sizeStyles[size],
          { borderColor: gradient[0] },
          disabled && styles.disabled,
          style,
        ]}
      >
        {loading ? (
          <ActivityIndicator color={gradient[0]} size="small" />
        ) : (
          <View style={styles.content}>
            {icon && <Text style={styles.icon}>{icon}</Text>}
            <Text style={[textSizeStyles[size], { color: gradient[0] }, textStyle]}>
              {title}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      style={[disabled && styles.disabled, style]}
    >
      <LinearGradient
        colors={disabled ? [colors.textMuted, colors.textTertiary] : gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[styles.gradient, sizeStyles[size]]}
      >
        {loading ? (
          <ActivityIndicator color={colors.text} size="small" />
        ) : (
          <View style={styles.content}>
            {icon && <Text style={styles.icon}>{icon}</Text>}
            <Text style={[textSizeStyles[size], styles.text, textStyle]}>
              {title}
            </Text>
          </View>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  gradient: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  text: {
    color: colors.text,
  },
  icon: {
    fontSize: 18,
  },
  outlineButton: {
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.5,
  },
});
