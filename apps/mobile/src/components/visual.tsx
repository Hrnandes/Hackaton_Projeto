import type { ComponentProps, ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const shadow = {
  shadowColor: '#111111',
  shadowOffset: { width: 0, height: 18 },
  shadowOpacity: 0.12,
  shadowRadius: 30,
  elevation: 8,
};

export function MobileScreen({
  children,
  scroll = true,
  className = '',
}: {
  children: ReactNode;
  scroll?: boolean;
  className?: string;
}) {
  const content = (
    <View className={`min-h-full px-5 pb-12 pt-14 ${className}`}>
      <View pointerEvents="none" style={styles.blobTop} />
      <View pointerEvents="none" style={styles.blobBottom} />
      {children}
    </View>
  );

  if (!scroll) {
    return <View className="flex-1 bg-dough">{content}</View>;
  }

  return (
    <ScrollView className="flex-1 bg-dough" contentContainerStyle={{ flexGrow: 1 }}>
      {content}
    </ScrollView>
  );
}

export function BrandMark({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizeClass = size === 'lg' ? 'h-16 w-16 rounded-[24px]' : size === 'sm' ? 'h-10 w-10 rounded-2xl' : 'h-12 w-12 rounded-2xl';
  const textClass = size === 'lg' ? 'text-2xl' : 'text-lg';
  return (
    <View className={`${sizeClass} items-center justify-center bg-ink`}>
      <Text className={`${textClass} font-black text-dough`}>OP</Text>
    </View>
  );
}

export function MobileHeader({
  eyebrow,
  title,
  description,
  right,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  right?: ReactNode;
}) {
  return (
    <View className="mb-6 flex-row items-start justify-between gap-4">
      <View className="flex-1">
        {eyebrow ? <Text className="text-xs font-black uppercase tracking-[3px] text-oven">{eyebrow}</Text> : null}
        <Text className="mt-1 text-4xl font-black leading-tight text-ink">{title}</Text>
        {description ? <Text className="mt-2 text-sm leading-5 text-slate-500">{description}</Text> : null}
      </View>
      {right}
    </View>
  );
}

export function MobileCard({ children, className = '', dark = false }: { children: ReactNode; className?: string; dark?: boolean }) {
  return (
    <View
      className={`rounded-[32px] border p-5 ${dark ? 'border-ink bg-ink' : 'border-ink/10 bg-surface'} ${className}`}
      style={shadow}
    >
      {children}
    </View>
  );
}

export function MetricTile({ label, value, hint, accent = false }: { label: string; value: string; hint?: string; accent?: boolean }) {
  return (
    <MobileCard className={`mb-3 flex-1 ${accent ? 'border-oven bg-surface' : ''}`}>
      <Text className="text-xs font-bold uppercase tracking-[2px] text-slate-500">{label}</Text>
      <Text className="mt-2 text-3xl font-black text-ink">{value}</Text>
      {hint ? <Text className="mt-1 text-xs text-slate-500">{hint}</Text> : null}
    </MobileCard>
  );
}

export function ActionButton({
  children,
  onPress,
  variant = 'primary',
  className = '',
}: {
  children: ReactNode;
  onPress?: (() => void) | undefined;
  variant?: 'primary' | 'secondary' | 'ghost' | 'success';
  className?: string;
}) {
  const variantClass =
    variant === 'secondary'
      ? 'bg-oven'
      : variant === 'ghost'
        ? 'border border-oven/20 bg-surface'
        : variant === 'success'
          ? 'bg-emerald-600'
          : 'bg-ink';
  const textClass = variant === 'ghost' ? 'text-ink' : 'text-white';
  return (
    <TouchableOpacity className={`rounded-2xl px-4 py-3 ${variantClass} ${className}`} onPress={onPress}>
      <Text className={`text-center text-sm font-black ${textClass}`}>{children}</Text>
    </TouchableOpacity>
  );
}

export function MobileInput(props: ComponentProps<typeof TextInput>) {
  return (
    <TextInput
      placeholderTextColor="#94a3b8"
      {...props}
      className={`rounded-2xl border border-oven/20 bg-surface px-4 py-3 text-ink ${props.className ?? ''}`}
    />
  );
}

export function StatusPill({ label, tone = 'neutral' }: { label: string; tone?: 'neutral' | 'green' | 'amber' | 'red' | 'blue' }) {
  const bgClass =
    tone === 'green'
      ? 'bg-emerald-100'
      : tone === 'amber'
        ? 'bg-[#F7E2DE]'
        : tone === 'red'
          ? 'bg-rose-100'
          : tone === 'blue'
            ? 'bg-sky-100'
            : 'bg-slate-100';
  const textClass =
    tone === 'green'
      ? 'text-emerald-700'
      : tone === 'amber'
        ? 'text-oven'
        : tone === 'red'
          ? 'text-rose-700'
          : tone === 'blue'
            ? 'text-sky-700'
            : 'text-slate-700';
  return (
    <View className={`self-start rounded-full px-3 py-1 ${bgClass}`}>
      <Text className={`text-xs font-black ${textClass}`}>{label}</Text>
    </View>
  );
}

export function SectionTitle({ title, description }: { title: string; description?: string }) {
  return (
    <View className="mb-3 mt-6">
      <Text className="text-xl font-black text-ink">{title}</Text>
      {description ? <Text className="mt-1 text-sm text-slate-500">{description}</Text> : null}
    </View>
  );
}

export function statusTone(status?: string): 'neutral' | 'green' | 'amber' | 'red' | 'blue' {
  if (!status) return 'neutral';
  if (['ACTIVE', 'DELIVERED', 'PAID', 'FINISHED', 'OPEN', 'Visitado'].includes(status)) return 'green';
  if (['SENT', 'APPROVED', 'SEPARATING', 'WAITING_AGENT', 'PENDING', 'Pendente', 'LEAD'].includes(status)) return 'amber';
  if (['CANCELLED', 'INACTIVE', 'OVERDUE', 'LOST'].includes(status)) return 'red';
  return 'blue';
}

const styles = StyleSheet.create({
  blobTop: {
    position: 'absolute',
    top: -90,
    right: -90,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(178, 34, 34, 0.14)',
  },
  blobBottom: {
    position: 'absolute',
    bottom: 140,
    left: -120,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(178, 34, 34, 0.08)',
  },
});
