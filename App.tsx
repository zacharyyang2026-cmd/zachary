import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

const platform = Platform.select({ ios: 'iOS', android: 'Android', default: 'Web' });

export default function App() {
  const [count, setCount] = useState(0);
  return (
    <SafeAreaProvider>
      <SafeAreaView style={s.screen}>
        <StatusBar style="dark" />
        <ScrollView contentContainerStyle={s.body}>
          <View style={s.panel}>
            <View style={s.header}>
              <Text style={s.brand}>Zachary</Text>
              <Text style={s.platform}>{platform}</Text>
            </View>
            <View style={s.center}>
              <View style={s.orbit}>
                <Text accessibilityLiveRegion="polite" style={s.number}>{count}</Text>
              </View>
              <Text style={s.title}>{count ? '点击成功' : '试试第一次点击'}</Text>
              <Text style={s.hint}>修改 App.tsx，保存后查看变化。</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => setCount(value => value + 1)}
              style={({ pressed }) => [s.button, pressed && s.pressed]}>
              <Text style={s.action}>点击计数  +1</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={!count}
              onPress={() => setCount(0)}
              style={s.reset}>
              <Text style={count ? s.hint : s.muted}>重置</Text>
            </Pressable>
          </View>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F7F8F2' },
  body: { flexGrow: 1, padding: 26, alignItems: 'center' },
  panel: { width: '100%', maxWidth: 440, flexGrow: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { color: '#153E36', fontSize: 22, fontWeight: '800', letterSpacing: -0.8 },
  platform: { color: '#155647', fontSize: 14, fontWeight: '600' },
  center: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 38 },
  orbit: { minWidth: 156, minHeight: 156, borderRadius: 90, backgroundColor: '#D8F4AF',
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  number: { color: '#153E36', fontSize: 64, fontWeight: '700', fontVariant: ['tabular-nums'] },
  title: { color: '#153E36', fontSize: 26, fontWeight: '700', marginTop: 28, marginBottom: 12 },
  hint: { color: '#51645E', fontSize: 15, textAlign: 'center' },
  button: { backgroundColor: '#155647', borderRadius: 18, alignItems: 'center', padding: 18 },
  pressed: { opacity: 0.78 },
  action: { color: 'white', fontWeight: '600', fontSize: 17 },
  reset: { alignItems: 'center', padding: 16 },
  muted: { color: '#80908A', fontSize: 15 },
});
