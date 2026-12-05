// Small pastel building blocks shared by every screen.
import React, { createElement, ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Platform, Pressable, ScrollView, StyleProp, StyleSheet, Text, TextInput, TextStyle, View, ViewStyle } from 'react-native';
import { C, ENVELOPE_COLORS, EMOJI_CHOICES, FONT, R, shadow } from './theme';

type TVariant = 'title' | 'h2' | 'body' | 'small' | 'tiny' | 'big';
const TS: Record<TVariant, TextStyle> = {
  // Gaegu is a small, handwritten face, so the sizes run a little larger than a normal font
  big: { fontSize: 38, fontWeight: '700', color: C.ink },
  title: { fontSize: 29, fontWeight: '700', color: C.ink },
  h2: { fontSize: 21, fontWeight: '700', color: C.ink },
  body: { fontSize: 18, color: C.ink },
  small: { fontSize: 16, color: C.inkSoft },
  tiny: { fontSize: 14, color: C.inkFaint },
};

export function T({ v = 'body', style, children, numberOfLines, ...rest }: { v?: TVariant; style?: StyleProp<TextStyle>; children?: ReactNode; numberOfLines?: number } & Record<string, unknown>) {
  return (
    <Text numberOfLines={numberOfLines} style={[{ fontFamily: FONT }, TS[v], style]} {...rest}>
      {children}
    </Text>
  );
}

export function Card({ children, style, tint }: { children: ReactNode; style?: StyleProp<ViewStyle>; tint?: string }) {
  return <View style={[s.card, tint ? { backgroundColor: tint } : null, style]}>{children}</View>;
}

type Tone = 'primary' | 'soft' | 'danger' | 'ghost' | 'mint';
export function Btn({ label, onPress, tone = 'primary', small, disabled, style }: { label: string; onPress: () => void; tone?: Tone; small?: boolean; disabled?: boolean; style?: StyleProp<ViewStyle> }) {
  const bg = { primary: C.lilacDeep, soft: C.lilac, danger: '#FBD3DD', ghost: 'transparent', mint: C.mint }[tone];
  const fg = { primary: '#fff', soft: C.ink, danger: C.danger, ghost: C.inkSoft, mint: C.ink }[tone];
  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      style={({ pressed }) => [s.btn, small && s.btnSmall, { backgroundColor: bg, opacity: disabled ? 0.45 : pressed ? 0.8 : 1 }, style]}
    >
      <T v="body" style={{ color: fg, fontWeight: '700', fontSize: small ? 16 : 18 }}>
        {label}
      </T>
    </Pressable>
  );
}

export function Chip({ label, color = C.lilac, onPress, selected }: { label: string; color?: string; onPress?: () => void; selected?: boolean }) {
  const inner = (
    <View style={[s.chip, { backgroundColor: color }, selected && { borderColor: C.ink, borderWidth: 2 }]}>
      <T v="tiny" style={{ color: C.ink, fontWeight: '700', fontSize: 14 }}>
        {label}
      </T>
    </View>
  );
  return onPress ? <Pressable onPress={onPress}>{inner}</Pressable> : inner;
}

export function Bar({ pct, color = C.mintDeep, height = 10 }: { pct: number; color?: string; height?: number }) {
  return (
    <View style={{ height, borderRadius: height, backgroundColor: '#EDF1F7', overflow: 'hidden' }}>
      <View style={{ width: `${Math.max(0, Math.min(1, pct)) * 100}%`, height, borderRadius: height, backgroundColor: color }} />
    </View>
  );
}

export function EmojiBadge({ emoji, color, size = 46 }: { emoji: string; color: string; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: size * 0.5 }}>{emoji}</Text>
    </View>
  );
}

export function Sheet({ visible, onClose, title, children }: { visible: boolean; onClose: () => void; title: string; children: ReactNode }) {
  if (!visible) return null;
  const body = (
    <View style={s.overlay}>
      <Pressable style={s.backdrop} onPress={onClose} />
      <View style={s.panel}>
        <View style={s.handle} />
        <View style={s.sheetHead}>
          <T v="title" style={{ fontSize: 25, flex: 1 }}>
            {title}
          </T>
          <Pressable onPress={onClose} hitSlop={12} style={s.close}>
            <T v="h2" style={{ color: C.inkSoft }}>
              ✕
            </T>
          </Pressable>
        </View>
        <ScrollView style={{ flexGrow: 0, flexShrink: 1 }} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 18, paddingTop: 6, gap: 12, paddingBottom: 36 }}>
          {children}
        </ScrollView>
      </View>
    </View>
  );
  // On the web the sheet is mounted on <body> so it always sits above the tab bar.
  return Platform.OS === 'web' ? createPortal(body, document.body) : body;
}

export function Field({ label, value, onChangeText, placeholder, keyboardType, secure, maxLength, autoFocus }: { label?: string; value: string; onChangeText: (t: string) => void; placeholder?: string; keyboardType?: 'default' | 'decimal-pad' | 'numeric'; secure?: boolean; maxLength?: number; autoFocus?: boolean }) {
  return (
    <View style={{ gap: 5 }}>
      {label ? <T v="small" style={{ fontWeight: '700' }}>{label}</T> : null}
      <TextInput
        style={[s.input, { fontFamily: FONT }]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={C.inkFaint}
        keyboardType={keyboardType}
        secureTextEntry={secure}
        maxLength={maxLength}
        autoFocus={autoFocus}
        autoCapitalize="none"
        autoCorrect={false}
      />
    </View>
  );
}

export const parseMoney = (t: string): number => {
  const n = parseFloat(t.replace(/[$,\s]/g, ''));
  return Number.isFinite(n) ? n : NaN;
};

/** A real browser date picker (this app only runs on the web). */
export function DateField({ label, value, onChange, min }: { label?: string; value: string; onChange: (v: string) => void; min?: string }) {
  return (
    <View style={{ gap: 5 }}>
      {label ? <T v="small" style={{ fontWeight: '700' }}>{label}</T> : null}
      {Platform.OS === 'web'
        ? createElement('input', {
            type: 'date',
            value,
            min,
            onChange: (e: { target: { value: string } }) => onChange(e.target.value),
            style: {
              fontFamily: FONT,
              fontSize: 19,
              color: C.ink,
              padding: '11px 12px',
              border: `1.5px solid ${C.line}`,
              borderRadius: R.input,
              background: '#fff',
              width: '100%',
              boxSizing: 'border-box',
            },
          })
        : null}
    </View>
  );
}

export function Segmented<V extends string>({ options, value, onChange }: { options: { value: V; label: string }[]; value: V; onChange: (v: V) => void }) {
  return (
    <View style={s.seg}>
      {options.map((o) => (
        <Pressable key={o.value} onPress={() => onChange(o.value)} style={[s.segItem, value === o.value && s.segOn]}>
          <T v="small" style={{ fontWeight: '700', color: value === o.value ? C.ink : C.inkSoft }}>
            {o.label}
          </T>
        </Pressable>
      ))}
    </View>
  );
}

export function EmojiPicker({ value, onChange }: { value: string; onChange: (e: string) => void }) {
  return (
    <View style={{ gap: 5 }}>
      <T v="small" style={{ fontWeight: '700' }}>Icon</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {EMOJI_CHOICES.map((e) => (
          <Pressable key={e} onPress={() => onChange(e)} style={[s.emoji, value === e && { backgroundColor: C.lilac, borderColor: C.lilacDeep }]}>
            <Text style={{ fontSize: 20 }}>{e}</Text>
          </Pressable>
        ))}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={[s.emoji, { backgroundColor: C.lilac, borderColor: C.lilacDeep }]}>
          <Text style={{ fontSize: 20 }}>{value}</Text>
        </View>
        <TextInput
          value=""
          onChangeText={(t) => {
            const seg = (Intl as any).Segmenter ? [...new (Intl as any).Segmenter(undefined, { granularity: 'grapheme' }).segment(t)].map((x: any) => x.segment) : Array.from(t);
            const pick = seg.find((g: string) => g.trim() !== '');
            if (pick) onChange(pick);
          }}
          placeholder="Or tap here and use your emoji keyboard"
          placeholderTextColor={C.inkSoft}
          style={{ flex: 1, borderWidth: 2, borderColor: C.line, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, fontSize: 19, fontFamily: FONT, color: C.ink }}
        />
      </View>
    </View>
  );
}

export function ColorPicker({ value, onChange }: { value: string; onChange: (c: string) => void }) {
  return (
    <View style={{ gap: 5 }}>
      <T v="small" style={{ fontWeight: '700' }}>Color</T>
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        {ENVELOPE_COLORS.map((c) => (
          <Pressable key={c} onPress={() => onChange(c)} style={[s.swatch, { backgroundColor: c }, value === c && { borderColor: C.ink }]} />
        ))}
      </View>
    </View>
  );
}

export function ErrorText({ children }: { children?: string | null }) {
  return children ? <T v="small" style={{ color: C.danger, fontWeight: '700' }}>{children}</T> : null;
}

export const s = StyleSheet.create({
  card: { backgroundColor: C.card, borderRadius: R.card, padding: 16, gap: 10, ...shadow(0.1) },
  btn: { borderRadius: R.pill, paddingVertical: 13, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center' },
  btnSmall: { paddingVertical: 8, paddingHorizontal: 14 },
  chip: { borderRadius: R.pill, paddingVertical: 4, paddingHorizontal: 10, borderWidth: 1.5, borderColor: 'transparent' },
  overlay: { position: (Platform.OS === 'web' ? 'fixed' : 'absolute') as 'absolute', left: 0, right: 0, top: 0, bottom: 0, zIndex: 50, justifyContent: 'flex-end' },
  backdrop: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(70, 70, 106, 0.35)' },
  panel: { width: '100%', maxWidth: 560, alignSelf: 'center', backgroundColor: '#FBFDFE', borderTopLeftRadius: 28, borderTopRightRadius: 28, maxHeight: '90%' },
  handle: { alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: C.line, marginTop: 8 },
  sheetHead: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 12 },
  close: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#EEF2F8', alignItems: 'center', justifyContent: 'center' },
  input: { backgroundColor: '#fff', borderWidth: 1.5, borderColor: C.line, borderRadius: R.input, paddingVertical: 11, paddingHorizontal: 12, fontSize: 19, color: C.ink },
  seg: { flexDirection: 'row', backgroundColor: '#EAF0F8', borderRadius: R.pill, padding: 4, gap: 2 },
  segItem: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: R.pill },
  segOn: { backgroundColor: '#fff', ...shadow(0.1) },
  emoji: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: 'transparent', backgroundColor: '#F2F6FB' },
  swatch: { width: 34, height: 34, borderRadius: 17, borderWidth: 3, borderColor: 'transparent' },
});
