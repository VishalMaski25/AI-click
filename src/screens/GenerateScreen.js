// Generation Screen - Batch generation with progress
import React, { useEffect, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, Animated, Alert, BackHandler, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { textStyles } from '../theme/typography';
import { spacing, borderRadius } from '../theme/spacing';
import Header from '../components/Header';
import ResultCard from '../components/ResultCard';
import GradientButton from '../components/GradientButton';
import useAppStore, { STYLES } from '../store/useAppStore';
import { generateBatchClipart, saveToCache } from '../services/apiService';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = (SCREEN_WIDTH - spacing.xl * 2 - spacing.md) / 2;

export default function GenerateScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const store = useAppStore();
  const { sourceImage, selectedStyles, customPrompt, styleIntensity, generations, isGenerating } = store;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const started = useRef(false);

  const total = selectedStyles.length;
  const completed = Object.values(generations).filter(g => g.status === 'done' || g.status === 'error').length;
  const succeeded = Object.values(generations).filter(g => g.status === 'done').length;
  const allDone = completed === total && total > 0;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }, []);

  useEffect(() => {
    Animated.timing(progressAnim, { toValue: total > 0 ? completed / total : 0, duration: 300, useNativeDriver: false }).start();
  }, [completed, total]);

  useEffect(() => {
    if (!sourceImage || started.current) return;
    started.current = true;
    runGeneration();
  }, [sourceImage]);

  useEffect(() => {
    const bh = BackHandler.addEventListener('hardwareBackPress', () => {
      if (isGenerating) {
        Alert.alert('In Progress', 'Leave?', [{ text: 'Stay' }, { text: 'Leave', onPress: () => navigation.goBack(), style: 'destructive' }]);
        return true;
      }
      return false;
    });
    return () => bh.remove();
  }, [isGenerating]);

  const runGeneration = useCallback(async () => {
    if (!sourceImage?.base64) { navigation.replace('Upload'); return; }
    store.setIsGenerating(true);
    store.initGenerations();
    const styles = STYLES.filter(s => selectedStyles.includes(s.id));
    try {
      await generateBatchClipart(sourceImage.base64, styles, customPrompt, styleIntensity, async (id, status, b64, err) => {
        if (status === 'done' && b64) {
          const uri = await saveToCache(b64, id);
          store.setGenerationStatus(id, { status: 'done', imageUri: uri });
        } else if (status === 'error') {
          store.setGenerationStatus(id, { status: 'error', error: err || 'Failed' });
        } else {
          store.setGenerationStatus(id, { status });
        }
      });
      store.setLastGenerationTime(Date.now());
    } catch (e) { console.error(e); }
    finally { store.setIsGenerating(false); }
  }, [sourceImage, selectedStyles, customPrompt, styleIntensity]);

  return (
    <View style={s.container}>
      <Header title={isGenerating ? 'Generating...' : allDone ? 'Results' : 'Generate'} subtitle={isGenerating ? `${completed}/${total}` : allDone ? `${succeeded}/${total} done` : ''} showBack onBack={() => navigation.goBack()} />
      <Animated.ScrollView contentContainerStyle={[s.content, { paddingBottom: insets.bottom + 32 }]} showsVerticalScrollIndicator={false} style={{ opacity: fadeAnim }}>
        {isGenerating && (
          <View style={s.progSection}>
            <View style={s.progBar}><Animated.View style={[s.progFill, { width: progressAnim.interpolate({ inputRange: [0,1], outputRange: ['0%','100%'] }) }]}><LinearGradient colors={colors.gradientPrimary} start={{x:0,y:0}} end={{x:1,y:0}} style={StyleSheet.absoluteFill} /></Animated.View></View>
            <Text style={s.progText}>✨ AI is creating your clipart...</Text>
          </View>
        )}
        <View style={s.grid}>
          {selectedStyles.map(id => (
            <View key={id} style={{ width: CARD_WIDTH }}>
              <ResultCard styleInfo={STYLES.find(s=>s.id===id)||{}} generation={generations[id]} onPress={() => generations[id]?.status === 'done' && navigation.navigate('Preview', { styleId: id })} onRetry={() => {}} />
            </View>
          ))}
        </View>
        {allDone && (
          <View style={s.actions}>
            {succeeded > 0 && <GradientButton title="View All Results" icon="🖼️" onPress={() => navigation.navigate('Results')} gradient={colors.gradientPrimary} size="large" />}
            <GradientButton title="New Photo" icon="📸" onPress={() => { useAppStore.getState().reset(); navigation.navigate('Upload'); }} variant="outline" gradient={[colors.textTertiary, colors.textSecondary]} size="medium" />
          </View>
        )}
      </Animated.ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.xl, gap: spacing.xl },
  progSection: { gap: spacing.sm, alignItems: 'center' },
  progBar: { width: '100%', height: 6, backgroundColor: colors.surface, borderRadius: 3, overflow: 'hidden' },
  progFill: { height: '100%', borderRadius: 3, overflow: 'hidden' },
  progText: { ...textStyles.bodySmall, color: colors.textSecondary },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  actions: { gap: spacing.md, alignItems: 'center', marginTop: spacing.md },
});
