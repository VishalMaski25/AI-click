// Home Screen - Landing page with hero section
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Animated,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { textStyles } from '../theme/typography';
import { spacing, borderRadius, shadows } from '../theme/spacing';
import GradientButton from '../components/GradientButton';
import useAppStore, { STYLES } from '../store/useAppStore';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const { history } = useAppStore();

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={colors.gradientHero}
        style={StyleSheet.absoluteFill}
      />
      
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + spacing['2xl'], paddingBottom: insets.bottom + spacing['2xl'] },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Logo & Branding */}
        <Animated.View
          style={[
            styles.heroSection,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
            },
          ]}
        >
          {/* Glowing orb effect */}
          <View style={styles.orbContainer}>
            <LinearGradient
              colors={['rgba(139,92,246,0.3)', 'rgba(236,72,153,0.2)', 'transparent']}
              style={styles.orb}
            />
          </View>

          <View style={styles.logoContainer}>
            <Text style={styles.logoEmoji}>🎨</Text>
            <LinearGradient
              colors={colors.gradientPrimary}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.logoLine}
            />
          </View>

          <Text style={styles.heroTitle}>AI Clipart{'\n'}Generator</Text>
          <Text style={styles.heroSubtitle}>
            Transform your photos into stunning clipart styles using the power of AI
          </Text>
        </Animated.View>

        {/* Style Previews */}
        <Animated.View style={[styles.stylesPreview, { opacity: fadeAnim }]}>
          <Text style={styles.sectionLabel}>AVAILABLE STYLES</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.stylesList}
          >
            {STYLES.map((style, index) => (
              <Animated.View
                key={style.id}
                style={[
                  styles.stylePreviewCard,
                  {
                    opacity: fadeAnim,
                    transform: [{
                      translateX: slideAnim.interpolate({
                        inputRange: [0, 30],
                        outputRange: [0, (index + 1) * 20],
                      }),
                    }],
                  },
                ]}
              >
                <LinearGradient
                  colors={style.colors}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.stylePreviewGradient}
                >
                  <Text style={styles.stylePreviewIcon}>{style.icon}</Text>
                  <Text style={styles.stylePreviewName}>{style.name}</Text>
                </LinearGradient>
              </Animated.View>
            ))}
          </ScrollView>
        </Animated.View>

        {/* Features */}
        <Animated.View style={[styles.features, { opacity: fadeAnim }]}>
          {[
            { icon: '📸', title: 'Upload Photo', desc: 'From camera or gallery' },
            { icon: '🎭', title: '5+ Art Styles', desc: 'Cartoon, Anime, Pixel & more' },
            { icon: '⚡', title: 'Batch Generate', desc: 'All styles at once' },
            { icon: '📤', title: 'Share & Save', desc: 'Download or share instantly' },
          ].map((feature, i) => (
            <View key={i} style={styles.featureCard}>
              <View style={styles.featureIcon}>
                <Text style={{ fontSize: 24 }}>{feature.icon}</Text>
              </View>
              <View style={styles.featureText}>
                <Text style={styles.featureTitle}>{feature.title}</Text>
                <Text style={styles.featureDesc}>{feature.desc}</Text>
              </View>
            </View>
          ))}
        </Animated.View>

        {/* CTA */}
        <Animated.View
          style={[
            styles.ctaSection,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <GradientButton
            title="Get Started"
            icon="🚀"
            onPress={() => navigation.navigate('Upload')}
            gradient={colors.gradientPrimary}
            size="large"
          />

          {history.length > 0 && (
            <TouchableOpacity
              onPress={() => navigation.navigate('History')}
              style={styles.historyLink}
            >
              <Text style={styles.historyText}>
                View History ({history.length})
              </Text>
            </TouchableOpacity>
          )}
        </Animated.View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Powered by AI ✨</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
  },
  // Hero
  heroSection: {
    alignItems: 'center',
    marginBottom: spacing['3xl'],
    position: 'relative',
  },
  orbContainer: {
    position: 'absolute',
    top: -80,
    width: 300,
    height: 300,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orb: {
    width: 260,
    height: 260,
    borderRadius: 130,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  logoEmoji: {
    fontSize: 64,
    marginBottom: spacing.md,
  },
  logoLine: {
    height: 3,
    width: 40,
    borderRadius: 2,
  },
  heroTitle: {
    ...textStyles.heroTitle,
    color: colors.text,
    textAlign: 'center',
    lineHeight: 62,
  },
  heroSubtitle: {
    ...textStyles.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.base,
    maxWidth: 300,
    lineHeight: 24,
  },
  // Styles preview
  stylesPreview: {
    width: SCREEN_WIDTH,
    marginBottom: spacing['3xl'],
  },
  sectionLabel: {
    ...textStyles.label,
    color: colors.textTertiary,
    marginBottom: spacing.base,
    paddingHorizontal: spacing.xl,
  },
  stylesList: {
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  stylePreviewCard: {
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
  },
  stylePreviewGradient: {
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
    minWidth: 100,
  },
  stylePreviewIcon: {
    fontSize: 28,
  },
  stylePreviewName: {
    ...textStyles.buttonSmall,
    color: '#fff',
    fontSize: 12,
  },
  // Features
  features: {
    width: '100%',
    gap: spacing.md,
    marginBottom: spacing['3xl'],
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    gap: spacing.base,
    borderWidth: 1,
    borderColor: colors.border,
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.md,
    backgroundColor: colors.backgroundTertiary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    ...textStyles.buttonSmall,
    color: colors.text,
  },
  featureDesc: {
    ...textStyles.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  // CTA
  ctaSection: {
    width: '100%',
    alignItems: 'center',
    gap: spacing.base,
  },
  historyLink: {
    padding: spacing.sm,
  },
  historyText: {
    ...textStyles.bodySmall,
    color: colors.primaryLight,
  },
  // Footer
  footer: {
    marginTop: spacing['4xl'],
    alignItems: 'center',
  },
  footerText: {
    ...textStyles.caption,
    color: colors.textMuted,
  },
});
