// Preview Screen - Full screen image preview with download/share
import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Alert, Dimensions, StatusBar } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Sharing from 'expo-sharing';
import * as MediaLibrary from 'expo-media-library';
import { colors } from '../theme/colors';
import { textStyles } from '../theme/typography';
import { spacing, borderRadius } from '../theme/spacing';
import GradientButton from '../components/GradientButton';
import useAppStore, { STYLES } from '../store/useAppStore';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function PreviewScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const { styleId } = route.params;
  const { generations, sourceImage } = useAppStore();
  const [showOriginal, setShowOriginal] = useState(false);

  const generation = generations[styleId];
  const style = STYLES.find(s => s.id === styleId);

  if (!generation?.imageUri) {
    navigation.goBack();
    return null;
  }

  const save = async () => {
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') { Alert.alert('Permission needed'); return; }
      await MediaLibrary.createAssetAsync(generation.imageUri);
      Alert.alert('Saved! ✅', `${style?.name} clipart saved to gallery.`);
    } catch { Alert.alert('Error', 'Save failed.'); }
  };

  const share = async () => {
    try {
      if (!(await Sharing.isAvailableAsync())) { Alert.alert('Not supported'); return; }
      await Sharing.shareAsync(generation.imageUri, { mimeType: 'image/png' });
    } catch (e) { console.error(e); }
  };

  return (
    <View style={s.container}>
      <StatusBar hidden />
      {/* Image */}
      <Image
        source={{ uri: showOriginal ? sourceImage?.uri : generation.imageUri }}
        style={s.image}
        resizeMode="contain"
      />
      {/* Top bar */}
      <View style={[s.topBar, { paddingTop: insets.top + spacing.sm }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.closeBtn}>
          <Text style={s.closeText}>✕</Text>
        </TouchableOpacity>
        <View style={s.styleBadge}>
          <Text style={s.badgeIcon}>{style?.icon}</Text>
          <Text style={s.badgeName}>{showOriginal ? 'Original' : style?.name}</Text>
        </View>
        <View style={{ width: 36 }} />
      </View>
      {/* Bottom bar */}
      <LinearGradient colors={['transparent', 'rgba(0,0,0,0.8)']} style={[s.bottomBar, { paddingBottom: insets.bottom + spacing.base }]}>
        {/* Before/After toggle */}
        {sourceImage && (
          <TouchableOpacity style={s.toggleBtn} onPressIn={() => setShowOriginal(true)} onPressOut={() => setShowOriginal(false)}>
            <Text style={s.toggleText}>👁️ Hold to see original</Text>
          </TouchableOpacity>
        )}
        <View style={s.bottomActions}>
          <GradientButton title="Save" icon="💾" onPress={save} gradient={colors.gradientSecondary} size="medium" style={{ flex: 1 }} />
          <GradientButton title="Share" icon="📤" onPress={share} gradient={colors.gradientAccent} size="medium" style={{ flex: 1 }} />
        </View>
      </LinearGradient>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  image: { width: SCREEN_WIDTH, height: SCREEN_HEIGHT, position: 'absolute' },
  topBar: { position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.base },
  closeBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' },
  closeText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  styleBadge: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, backgroundColor: 'rgba(0,0,0,0.5)', paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: borderRadius.full },
  badgeIcon: { fontSize: 16 },
  badgeName: { ...textStyles.buttonSmall, color: '#fff', fontSize: 13 },
  bottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: spacing.xl, gap: spacing.base },
  toggleBtn: { alignSelf: 'center', backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: spacing.xl, paddingVertical: spacing.sm, borderRadius: borderRadius.full },
  toggleText: { ...textStyles.bodySmall, color: 'rgba(255,255,255,0.8)' },
  bottomActions: { flexDirection: 'row', gap: spacing.md },
});
