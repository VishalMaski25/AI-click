// Results Screen - Full gallery view of all generated cliparts
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Alert, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Sharing from 'expo-sharing';
import * as MediaLibrary from 'expo-media-library';
import * as FileSystem from 'expo-file-system';
import { colors } from '../theme/colors';
import { textStyles } from '../theme/typography';
import { spacing, borderRadius, shadows } from '../theme/spacing';
import Header from '../components/Header';
import GradientButton from '../components/GradientButton';
import useAppStore, { STYLES } from '../store/useAppStore';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ResultsScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { generations, sourceImage } = useAppStore();
  const [saving, setSaving] = useState(null);

  const successResults = Object.entries(generations)
    .filter(([_, g]) => g.status === 'done' && g.imageUri)
    .map(([id, g]) => ({ id, ...g, style: STYLES.find(s => s.id === id) }));

  const downloadImage = async (result) => {
    try {
      setSaving(result.id);
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') { Alert.alert('Permission needed', 'Storage access required.'); return; }
      const asset = await MediaLibrary.createAssetAsync(result.imageUri);
      Alert.alert('Saved! ✅', `${result.style?.name || 'Clipart'} saved to gallery.`);
    } catch (e) {
      Alert.alert('Error', 'Failed to save image.');
    } finally { setSaving(null); }
  };

  const shareImage = async (result) => {
    try {
      if (!(await Sharing.isAvailableAsync())) { Alert.alert('Not supported'); return; }
      await Sharing.shareAsync(result.imageUri, { mimeType: 'image/png', dialogTitle: 'Share Clipart' });
    } catch (e) { console.error(e); }
  };

  const downloadAll = async () => {
    setSaving('all');
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') { Alert.alert('Permission needed'); return; }
      for (const result of successResults) {
        await MediaLibrary.createAssetAsync(result.imageUri);
      }
      Alert.alert('All Saved! ✅', `${successResults.length} cliparts saved to gallery.`);
    } catch (e) { Alert.alert('Error', 'Failed to save.'); }
    finally { setSaving(null); }
  };

  return (
    <View style={s.container}>
      <Header title="Your Cliparts" subtitle={`${successResults.length} images generated`} showBack onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={[s.content, { paddingBottom: insets.bottom + 32 }]} showsVerticalScrollIndicator={false}>
        {/* Before/After comparison */}
        {sourceImage && (
          <View style={s.compareSection}>
            <Text style={s.sectionLabel}>ORIGINAL</Text>
            <View style={s.originalCard}>
              <Image source={{ uri: sourceImage.uri }} style={s.originalImage} resizeMode="cover" />
            </View>
          </View>
        )}

        <Text style={s.sectionLabel}>GENERATED STYLES</Text>
        {/* Results list */}
        {successResults.map((result) => (
          <View key={result.id} style={s.resultCard}>
            <TouchableOpacity activeOpacity={0.9} onPress={() => navigation.navigate('Preview', { styleId: result.id })}>
              <Image source={{ uri: result.imageUri }} style={s.resultImage} resizeMode="cover" />
            </TouchableOpacity>
            <View style={s.resultInfo}>
              <View style={s.resultHeader}>
                <Text style={s.resultIcon}>{result.style?.icon}</Text>
                <Text style={s.resultName}>{result.style?.name}</Text>
              </View>
              <View style={s.resultActions}>
                <TouchableOpacity style={s.actionBtn} onPress={() => downloadImage(result)}>
                  <LinearGradient colors={colors.gradientSecondary} style={s.actionGradient}>
                    <Text style={s.actionText}>💾 Save</Text>
                  </LinearGradient>
                </TouchableOpacity>
                <TouchableOpacity style={s.actionBtn} onPress={() => shareImage(result)}>
                  <LinearGradient colors={colors.gradientAccent} style={s.actionGradient}>
                    <Text style={s.actionText}>📤 Share</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ))}

        {/* Batch actions */}
        <View style={s.batchActions}>
          <GradientButton title="Save All to Gallery" icon="📥" onPress={downloadAll} loading={saving === 'all'} gradient={colors.gradientPrimary} size="large" />
          <GradientButton title="Start Over" icon="🔄" onPress={() => { useAppStore.getState().reset(); navigation.navigate('Home'); }} variant="outline" gradient={[colors.textTertiary, colors.textSecondary]} size="medium" />
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.xl, gap: spacing.xl },
  sectionLabel: { ...textStyles.label, color: colors.textTertiary },
  compareSection: { gap: spacing.sm },
  originalCard: { borderRadius: borderRadius.xl, overflow: 'hidden', borderWidth: 1, borderColor: colors.border },
  originalImage: { width: '100%', aspectRatio: 1, maxHeight: 200 },
  resultCard: { backgroundColor: colors.card, borderRadius: borderRadius.xl, overflow: 'hidden', borderWidth: 1, borderColor: colors.border, ...shadows.md },
  resultImage: { width: '100%', aspectRatio: 1 },
  resultInfo: { padding: spacing.base, gap: spacing.md },
  resultHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  resultIcon: { fontSize: 20 },
  resultName: { ...textStyles.h4, color: colors.text },
  resultActions: { flexDirection: 'row', gap: spacing.md },
  actionBtn: { flex: 1, borderRadius: borderRadius.lg, overflow: 'hidden' },
  actionGradient: { paddingVertical: spacing.sm, alignItems: 'center', borderRadius: borderRadius.lg },
  actionText: { ...textStyles.buttonSmall, color: '#fff', fontSize: 13 },
  batchActions: { gap: spacing.md, alignItems: 'center', marginTop: spacing.md },
});
