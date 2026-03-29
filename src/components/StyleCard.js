// Style Card Component - For style selection grid
import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme/colors';
import { textStyles } from '../theme/typography';
import { borderRadius, spacing, shadows } from '../theme/spacing';

export default function StyleCard({
  style: artStyle,
  selected = false,
  onPress,
  size = 'normal', // 'normal', 'compact'
}) {
  const { name, icon, description, colors: styleColors } = artStyle;

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      style={[
        styles.container,
        size === 'compact' && styles.containerCompact,
        selected && styles.selected,
        selected && shadows.glow(styleColors[0]),
      ]}
    >
      <LinearGradient
        colors={selected ? styleColors : [colors.surface, colors.card]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.gradient, size === 'compact' && styles.gradientCompact]}
      >
        {/* Selection indicator */}
        {selected && (
          <View style={styles.checkBadge}>
            <Text style={styles.checkIcon}>✓</Text>
          </View>
        )}

        <Text style={[styles.icon, size === 'compact' && styles.iconCompact]}>
          {icon}
        </Text>
        <Text
          style={[
            styles.name,
            size === 'compact' && styles.nameCompact,
            selected && styles.nameSelected,
          ]}
          numberOfLines={1}
        >
          {name}
        </Text>
        {size !== 'compact' && (
          <Text
            style={[styles.description, selected && styles.descSelected]}
            numberOfLines={2}
          >
            {description}
          </Text>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: borderRadius.xl,
    borderWidth: 1.5,
    borderColor: colors.border,
    overflow: 'hidden',
    flex: 1,
  },
  containerCompact: {
    flex: 0,
    minWidth: 90,
  },
  selected: {
    borderColor: 'transparent',
  },
  gradient: {
    padding: spacing.base,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 130,
    gap: spacing.sm,
    position: 'relative',
  },
  gradientCompact: {
    padding: spacing.md,
    minHeight: 80,
    gap: 4,
  },
  checkBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkIcon: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  icon: {
    fontSize: 36,
  },
  iconCompact: {
    fontSize: 24,
  },
  name: {
    ...textStyles.buttonSmall,
    color: colors.text,
    textAlign: 'center',
  },
  nameCompact: {
    fontSize: 11,
  },
  nameSelected: {
    color: '#fff',
  },
  description: {
    ...textStyles.caption,
    color: colors.textTertiary,
    textAlign: 'center',
  },
  descSelected: {
    color: 'rgba(255,255,255,0.8)',
  },
});
