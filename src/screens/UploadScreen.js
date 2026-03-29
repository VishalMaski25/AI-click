// Upload Screen - Image picker with preview
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  Animated,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { textStyles } from '../theme/typography';
import { spacing, borderRadius, shadows } from '../theme/spacing';
import Header from '../components/Header';
import GradientButton from '../components/GradientButton';
import useAppStore from '../store/useAppStore';
import { processImage, validateImageFormat } from '../utils/imageUtils';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function UploadScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { sourceImage, setSourceImage } = useAppStore();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, friction: 8, useNativeDriver: true }),
    ]).start();
  }, []);

  const pickImage = async (source) => {
    try {
      setError(null);
      
      // Request permissions
      if (source === 'camera') {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission Required', 'Camera access is needed to take photos.');
          return;
        }
      } else {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission Required', 'Gallery access is needed to select photos.');
          return;
        }
      }

      const options = {
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      };

      const result = source === 'camera'
        ? await ImagePicker.launchCameraAsync(options)
        : await ImagePicker.launchImageLibraryAsync(options);

      if (result.canceled) return;

      const asset = result.assets[0];
      
      // Validate format
      const validation = validateImageFormat(asset.uri);
      if (!validation.valid) {
        setError(validation.error);
        return;
      }

      // Process (compress/resize)
      setProcessing(true);
      const processed = await processImage(asset.uri);
      setSourceImage(processed);
      setProcessing(false);
    } catch (err) {
      setProcessing(false);
      setError(err.message || 'Failed to pick image');
      console.error('Image pick error:', err);
    }
  };

  const removeImage = () => {
    setSourceImage(null);
    setError(null);
  };

  return (
    <View style={styles.container}>
      <Header
        title="Upload Photo"
        subtitle="Choose your source image"
        showBack
        onBack={() => navigation.goBack()}
      />

      <Animated.ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + spacing['2xl'] },
        ]}
        showsVerticalScrollIndicator={false}
        style={{ opacity: fadeAnim, transform: [{ scale: scaleAnim }] }}
      >
        {/* Upload Area */}
        {!sourceImage ? (
          <View style={styles.uploadArea}>
            <LinearGradient
              colors={[colors.surface, colors.card]}
              style={styles.uploadGradient}
            >
              {/* Dashed border effect */}
              <View style={styles.dashedBorder}>
                <Text style={styles.uploadIcon}>📸</Text>
                <Text style={styles.uploadTitle}>Upload Your Photo</Text>
                <Text style={styles.uploadDesc}>
                  Take a photo or select from your gallery
                </Text>

                {/* Upload buttons */}
                <View style={styles.uploadButtons}>
                  <TouchableOpacity
                    style={styles.uploadBtn}
                    onPress={() => pickImage('camera')}
                    disabled={processing}
                  >
                    <LinearGradient
                      colors={colors.gradientSecondary}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.uploadBtnGradient}
                    >
                      <Text style={styles.uploadBtnIcon}>📷</Text>
                      <Text style={styles.uploadBtnText}>Camera</Text>
                    </LinearGradient>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.uploadBtn}
                    onPress={() => pickImage('gallery')}
                    disabled={processing}
                  >
                    <LinearGradient
                      colors={colors.gradientPrimary}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.uploadBtnGradient}
                    >
                      <Text style={styles.uploadBtnIcon}>🖼️</Text>
                      <Text style={styles.uploadBtnText}>Gallery</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>

                {/* Supported formats */}
                <Text style={styles.formatsText}>
                  Supports: JPG, PNG, WebP • Max: 5MB
                </Text>
              </View>
            </LinearGradient>
          </View>
        ) : (
          /* Image Preview */
          <View style={styles.previewArea}>
            <View style={styles.previewCard}>
              <Image
                source={{ uri: sourceImage.uri }}
                style={styles.previewImage}
                resizeMode="cover"
              />
              
              {/* Overlay controls */}
              <View style={styles.previewOverlay}>
                <TouchableOpacity
                  style={styles.removeBtn}
                  onPress={removeImage}
                >
                  <Text style={styles.removeBtnText}>✕</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Image info */}
            <View style={styles.imageInfo}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Size</Text>
                <Text style={styles.infoValue}>
                  {sourceImage.width} × {sourceImage.height}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Status</Text>
                <View style={styles.statusBadge}>
                  <View style={styles.statusDot} />
                  <Text style={styles.statusText}>Ready</Text>
                </View>
              </View>
            </View>

            {/* Change image */}
            <View style={styles.changeButtons}>
              <TouchableOpacity
                style={styles.changeBtn}
                onPress={() => pickImage('camera')}
              >
                <Text style={styles.changeBtnText}>📷 Retake</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.changeBtn}
                onPress={() => pickImage('gallery')}
              >
                <Text style={styles.changeBtnText}>🖼️ Change</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Processing indicator */}
        {processing && (
          <View style={styles.processingBar}>
            <LinearGradient
              colors={colors.gradientSecondary}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.processingGradient}
            >
              <Text style={styles.processingText}>⏳ Processing image...</Text>
            </LinearGradient>
          </View>
        )}

        {/* Error */}
        {error && (
          <View style={styles.errorBar}>
            <Text style={styles.errorText}>⚠️ {error}</Text>
          </View>
        )}

        {/* Continue button */}
        {sourceImage && (
          <View style={styles.continueSection}>
            <GradientButton
              title="Select Styles"
              icon="🎨"
              onPress={() => navigation.navigate('StyleSelect')}
              gradient={colors.gradientPrimary}
              size="large"
            />
          </View>
        )}

        {/* Tips */}
        <View style={styles.tipsSection}>
          <Text style={styles.tipsTitle}>📌 Tips for Best Results</Text>
          {[
            'Use a clear, well-lit photo',
            'Face the camera directly for portraits',
            'Avoid heavy filters on source photo',
            'Square photos work best',
          ].map((tip, i) => (
            <View key={i} style={styles.tipRow}>
              <Text style={styles.tipBullet}>•</Text>
              <Text style={styles.tipText}>{tip}</Text>
            </View>
          ))}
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
  // Upload area
  uploadArea: {
    borderRadius: borderRadius['2xl'],
    overflow: 'hidden',
  },
  uploadGradient: {
    padding: 2,
    borderRadius: borderRadius['2xl'],
  },
  dashedBorder: {
    borderWidth: 2,
    borderColor: colors.borderLight,
    borderStyle: 'dashed',
    borderRadius: borderRadius['2xl'],
    padding: spacing['3xl'],
    alignItems: 'center',
    gap: spacing.md,
  },
  uploadIcon: {
    fontSize: 56,
    marginBottom: spacing.sm,
  },
  uploadTitle: {
    ...textStyles.h3,
    color: colors.text,
  },
  uploadDesc: {
    ...textStyles.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  uploadButtons: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.xl,
    width: '100%',
  },
  uploadBtn: {
    flex: 1,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
  },
  uploadBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.base,
    gap: spacing.sm,
  },
  uploadBtnIcon: {
    fontSize: 18,
  },
  uploadBtnText: {
    ...textStyles.button,
    color: '#fff',
    fontSize: 15,
  },
  formatsText: {
    ...textStyles.caption,
    color: colors.textMuted,
    marginTop: spacing.md,
  },
  // Preview
  previewArea: {
    gap: spacing.base,
  },
  previewCard: {
    borderRadius: borderRadius['2xl'],
    overflow: 'hidden',
    ...shadows.lg,
    position: 'relative',
    borderWidth: 1,
    borderColor: colors.border,
  },
  previewImage: {
    width: '100%',
    aspectRatio: 1,
  },
  previewOverlay: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
  },
  removeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  imageInfo: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    ...textStyles.bodySmall,
    color: colors.textSecondary,
  },
  infoValue: {
    ...textStyles.bodySmall,
    color: colors.text,
    fontWeight: '600',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.success,
  },
  statusText: {
    ...textStyles.bodySmall,
    color: colors.success,
    fontWeight: '600',
  },
  changeButtons: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  changeBtn: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  changeBtnText: {
    ...textStyles.bodySmall,
    color: colors.textSecondary,
  },
  // Processing
  processingBar: {
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
  },
  processingGradient: {
    padding: spacing.base,
    alignItems: 'center',
  },
  processingText: {
    ...textStyles.bodySmall,
    color: '#fff',
    fontWeight: '600',
  },
  // Error
  errorBar: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: borderRadius.lg,
    padding: spacing.base,
    borderWidth: 1,
    borderColor: colors.errorDark,
  },
  errorText: {
    ...textStyles.bodySmall,
    color: colors.errorLight,
    textAlign: 'center',
  },
  // Continue
  continueSection: {
    marginTop: spacing.md,
  },
  // Tips
  tipsSection: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tipsTitle: {
    ...textStyles.buttonSmall,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  tipRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  tipBullet: {
    color: colors.primary,
    fontWeight: '700',
  },
  tipText: {
    ...textStyles.bodySmall,
    color: colors.textSecondary,
    flex: 1,
  },
});
