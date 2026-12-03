// "The otter comes home from work" and "the whale collects" moments.
import { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';
import { Otter, Pearl, Shell, WhalePhoto } from './art';
import { Btn, T } from './kit';
import { fmtMoney } from './logic';
import type { DueResult } from './logic';
import { C } from './theme';

export type Moment =
  | { kind: 'work'; name: string; total: number; count: number }
  | { kind: 'whale'; visits: DueResult['visits'] }
  | { kind: 'thrift'; month: string; pearls: number; spent: number; income: number };

export function momentsFrom(r: DueResult, otterName: string): Moment[] {
  const out: Moment[] = [];
  if (r.incomeCount > 0 && r.incomeTotal > 0) out.push({ kind: 'work', name: otterName, total: r.incomeTotal, count: r.incomeCount });
  if (r.visits.length > 0) out.push({ kind: 'whale', visits: r.visits });
  if (r.thrift) out.push({ kind: 'thrift', ...r.thrift });
  return out;
}

export default function Celebrate({ moment, onNext }: { moment: Moment; onNext: () => void }) {
  const slide = useRef(new Animated.Value(0)).current;
  const pop = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    slide.setValue(0);
    pop.setValue(0);
    Animated.sequence([
      Animated.timing(slide, { toValue: 1, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
      Animated.spring(pop, { toValue: 1, useNativeDriver: false }),
    ]).start();
  }, [moment, slide, pop]);

  const fromX = moment.kind === 'work' ? -260 : 260;
  const total = moment.kind === 'whale' ? moment.visits.reduce((s, v) => s + v.amount, 0) : 0;

  return (
    <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, zIndex: 100, backgroundColor: 'rgba(120, 150, 200, 0.55)', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <View style={{ width: '100%', maxWidth: 380, backgroundColor: moment.kind === 'whale' ? '#E8F3FC' : '#FFF9E3', borderRadius: 30, padding: 22, alignItems: 'center', gap: 10, overflow: 'hidden' }}>
        <Animated.View style={{ transform: [{ translateX: slide.interpolate({ inputRange: [0, 1], outputRange: [fromX, 0] }) }] }}>
          {moment.kind === 'whale' ? (
            <View style={{ width: 300, height: 170, overflow: 'hidden', borderRadius: 22, backgroundColor: '#7FA8E8' }}>
              <View style={{ position: 'absolute', right: -30, top: -34 }}>
                <WhalePhoto width={270} />
              </View>
            </View>
          ) : (
            <Otter size={210} bag />
          )}
        </Animated.View>
        {moment.kind === 'thrift' ? (
          <>
            <T v="title" style={{ textAlign: 'center' }}>A thrifty month! 🌟</T>
            <Animated.View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, opacity: pop }}>
              <Pearl size={32} />
              <T v="big">+{moment.pearls} pearls</T>
            </Animated.View>
            <T v="small" style={{ textAlign: 'center' }}>
              So far in {new Date(`${moment.month}-01T12:00:00`).toLocaleDateString('en-US', { month: 'long' })} you've spent {fmtMoney(moment.spent)} of {fmtMoney(moment.income)} earned, under 30%. Stay under to keep these pearls. Bills aren't counted.
            </T>
          </>
        ) : moment.kind === 'work' ? (
          <>
            <T v="title" style={{ textAlign: 'center' }}>{moment.name} is home from work!</T>
            <Animated.View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, opacity: pop, transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }] }}>
              <Shell size={34} />
              <T v="big">+{fmtMoney(moment.total)}</T>
            </Animated.View>
            <T v="small" style={{ textAlign: 'center' }}>{moment.count > 1 ? `${moment.count} paydays` : 'Payday'} found shells on the sea floor.</T>
          </>
        ) : (
          <>
            <T v="title" style={{ textAlign: 'center' }}>The whale stopped by 🐋</T>
            <View style={{ width: '100%', gap: 6 }}>
              {moment.visits.map((v, i) => (
                <View key={i} style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                  <T v="body" style={{ fontSize: 18 }}>{v.emoji}</T>
                  <T v="body" style={{ flex: 1 }}>{v.name}</T>
                  <T v="body" style={{ fontWeight: '700' }}>-{fmtMoney(v.amount)}</T>
                  {v.fromReserve > 0 ? <T v="tiny">({fmtMoney(v.fromReserve)} was set aside)</T> : null}
                </View>
              ))}
            </View>
            <T v="small" style={{ color: C.inkSoft }}>Collected {fmtMoney(total)} in shells for your bills.</T>
          </>
        )}
        <Btn label="Thanks!" onPress={onNext} style={{ alignSelf: 'stretch' }} />
      </View>
    </View>
  );
}
