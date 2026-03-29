// Style Selection Screen
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Animated,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { textStyles } from '../theme/typography';
import { spacing, borderRadius } from '../theme/spacing';
import Header from '../components/Header';
import GradientButton from '../components/GradientButton';
import StyleCard from '../components/StyleCard';
import useAppStore, { STYLES } from '../store/useAppStore';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_GAP = spacing.md;
const CARD_WIDTH = (SCREEN_WIDTH - spacing.xl * 2 - CARD_GAP) / 2;

const INTENSITY_PRESETS = [
  { value: 30, label: 'Subtle' },
  { value: 50, label: 'Medium' },
  { value: 75, label: 'Strong' },
  { value: 100, label: 'Max' },
];

export default function StyleSelectScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const {
    selectedStyles,
    toggleStyle,
    selectAllStyles,
    customPrompt,
    setCustomPrompt,
    styleIntensity,
    setStyleIntensity,
    sourceImage,
  } = useAppStore();
  
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  // Redirect if no image
  useEffect(() => {
    if (!sourceImage) {
      navigation.replace('Upload');
    }
  }, [sourceImage]);

  return (
    <View style={styles.container}>
      <Header
        title="Choose Styles"
        subtitle={`${selectedStyles.length} style${selectedStyles.length !== 1 ? 's' : ''} selected`}
        showBack
        onBack={() => navigation.goBack()}
      />

      <Animated.ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + spacing['2xl'] },
        ]}
        showsVerticalScrollIndicator={false}
        style={{ opacity: fadeAnim }}
      >
        {/* Quick actions */}
        <View style={styles.quickActions}>
          <GradientButton
            title="Select All"
            onPress={selectAllStyles}
            variant="outline"
            size="small"
            gradient={colors.gradientPrimary}
          />
          <View style={styles.countBadge}>
            <Text style={styles.countText}>
              {selectedStyles.length} / {STYLES.length}
            </Text>
          </View>
        </View>

        {/* Style Grid */}
        <View style={styles.grid}>
          {STYLES.map((style) => (
            <View key={style.id} style={{ width: CARD_WIDTH }}>
              <StyleCard
                style={style}
                selected={selectedStyles.includes(style.id)}
                onPress={() => toggleStyle(style.id)}
              />
            </View>
          ))}
        </View>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Style Intensity */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🎚️ Style Intensity</Text>
          <Text style={styles.sectionDesc}>
            Control how strongly the style is applied
          </Text>
          <View style={styles.intensityRow}>
            {INTENSITY_PRESETS.map((preset) => (
              <TouchableOpacity
                key={preset.value}
                onPress={() => setStyleIntensity(preset.value)}
                style={[
                  styles.intensityBtn,
                  styleIntensity === preset.value && styles.intensityBtnActive,
                ]}
              >
                {styleIntensity === preset.value ? (
                  <LinearGradient
                    colors={colors.gradientPrimary}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.intensityBtnGradient}
                  >
                    <Text style={[styles.intensityBtnText, styles.intensityBtnTextActive]}>{preset.label}</Text>
                    <Text style={[styles.intensityBtnValue, styles.intensityBtnTextActive]}>{preset.value}%</Text>
                  </LinearGradient>
                ) : (
                  <View style={styles.intensityBtnInner}>
                    <Text style={styles.intensityBtnText}>{preset.label}</Text>
                    <Text style={styles.intensityBtnValue}>{preset.value}%</Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Custom Prompt */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>✏️ Custom Prompt (Optional)</Text>
          <Text style={styles.sectionDesc}>
            Add additional instructions for the AI
          </Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="e.g., 'with a space background' or 'wearing a crown'"
              placeholderTextColor={colors.textMuted}
              value={customPrompt}
              onChangeText={setCustomPrompt}
              multiline
              maxLength={200}
              numberOfLines={3}
            />
            <Text style={styles.charCount}>
              {customPrompt.length} / 200
            </Text>
          </View>
        </View>

        {/* Generate Button */}
        <View style={styles.generateSection}>
          <GradientButton
            title={`Generate ${selectedStyles.length} Style${selectedStyles.length !== 1 ? 's' : ''}`}
            icon="✨"
            onPress={() => navigation.navigate('Generate')}
            gradient={colors.gradientPrimary}
            size="large"
            disabled={selectedStyles.length === 0}
          />
          <Text style={styles.generateHint}>
            ⏱ Estimated time: ~{selectedStyles.length * 8}s
          </Text>
        </View>
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.xl,
    gap: spacing.xl,
  },
  // Quick actions
  quickActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  countBadge: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  countText: {
    ...textStyles.bodySmall,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  // Grid
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: CARD_GAP,
  },
  // Divider
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.sm,
  },
  // Section
  section: {
    gap: spacing.sm,
  },
  sectionTitle: {
    ...textStyles.h4,
    color: colors.text,
    fontSize: 17,
  },
  sectionDesc: {
    ...textStyles.bodySmall,
    color: colors.textSecondary,
  },
  // Intensity
  intensityRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  intensityBtn: {
    flex: 1,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  intensityBtnActive: {
    borderColor: 'transparent',
  },
  intensityBtnGradient: {
    paddingVertical: spacing.md,
    alignItems: 'center',
    gap: 2,
  },
  intensityBtnInner: {
    paddingVertical: spacing.md,
    alignItems: 'center',
    gap: 2,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
  },
  intensityBtnText: {
    ...textStyles.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  intensityBtnTextActive: {
    color: '#fff',
  },
  intensityBtnValue: {
    ...textStyles.caption,
    color: colors.textMuted,
    fontSize: 10,
  },
  // Input
  inputWrapper: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: spacing.sm,
  },
  input: {
    color: colors.text,
    fontSize: 14,
    padding: spacing.base,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  charCount: {
    ...textStyles.caption,
    color: colors.textMuted,
    textAlign: 'right',
    paddingRight: spacing.md,
    paddingBottom: spacing.sm,
  },
  // Generate
  generateSection: {
    gap: spacing.md,
    marginTop: spacing.md,
    alignItems: 'center',
  },
  generateHint: {
    ...textStyles.caption,
    color: colors.textTertiary,
  },
});
