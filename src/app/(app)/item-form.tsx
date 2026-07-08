import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import NetInfo from '@react-native-community/netinfo';

import { FormError } from '@/components/form-error';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { enqueueOfflineCreate } from '@/services/offlineItems';
import { addItem, getItems, saveItem } from '@/services/items';
import { emitItemsCacheUpdated } from '@/services/itemEvents';
import type { ItemStatus } from '@/types/item';

export default function ItemFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { user } = useAuth();
  const editing = Boolean(id);

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [status, setStatus] = useState<ItemStatus>('pending');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(editing);
  const [busy, setBusy] = useState(false);
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const unsub = NetInfo.addEventListener((state) => {
      setIsOnline(Boolean(state.isConnected));
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!id) return;

    getItems()
      .then((rows) => {
        const row = rows.find((r) => r.id === id);
        if (!row) {
          setError('Not found');
          return;
        }
        setTitle(row.title);
        setAmount(String(row.amount));
        setStatus(row.status);
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Load failed'))
      .finally(() => setLoading(false));
  }, [id]);

  async function save() {
    setError('');
    if (!title.trim()) {
      setError('Title required');
      return;
    }

    const amt = Number(amount);
    if (Number.isNaN(amt) || amt < 0) {
      setError('Invalid amount');
      return;
    }
    if (!user) return;

    setBusy(true);
    try {
      if (editing && id) {
        if (!isOnline) {
          setError('Go online to edit items');
          return;
        }
        await saveItem(id, { title, amount: amt, status });
      } else {
        if (!isOnline) {
          const clientId = `tmp_${Date.now()}`;
          const createdAt = new Date().toISOString();
          await enqueueOfflineCreate(user.id, clientId, { title, amount: amt, status }, createdAt);
          emitItemsCacheUpdated();
          router.back();
          return;
        }

        await addItem(user.id, { title, amount: amt, status });
      }
      router.back();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.wrap}
    >
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <Text style={styles.heading}>{editing ? 'Edit' : 'New item'}</Text>
        <FormError text={error} />

        <Text style={styles.label}>Title</Text>
        <TextInput
          placeholder="Electric bill"
          placeholderTextColor={Colors.light.textSecondary}
          style={styles.input}
          value={title}
          onChangeText={setTitle}
        />

        <Text style={styles.label}>Amount</Text>
        <TextInput
          keyboardType="decimal-pad"
          placeholder="0.00"
          placeholderTextColor={Colors.light.textSecondary}
          style={styles.input}
          value={amount}
          onChangeText={setAmount}
        />

        <Text style={styles.label}>Status</Text>
        <View style={styles.statusRow}>
          {(['pending', 'done'] as ItemStatus[]).map((s) => (
            <Pressable
              key={s}
              style={[styles.chip, status === s && styles.chipOn]}
              onPress={() => setStatus(s)}
            >
              <Text style={[styles.chipLabel, status === s && styles.chipLabelOn]}>
                {s === 'pending' ? 'Pending' : 'Done'}
              </Text>
            </Pressable>
          ))}
        </View>

        <Pressable disabled={busy} style={[styles.btn, busy && styles.btnOff]} onPress={save}>
          {busy ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.btnLabel}>{editing ? 'Save' : 'Add'}</Text>
          )}
        </Pressable>

        <Pressable style={styles.cancel} onPress={() => router.back()}>
          <Text style={styles.cancelLabel}>Cancel</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: Colors.light.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  body: { padding: 20 },
  heading: { fontSize: 22, fontWeight: '700', color: Colors.light.text, marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '600', color: Colors.light.text, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 16,
    backgroundColor: '#fff',
    color: Colors.light.text,
  },
  statusRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  chip: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#fff',
  },
  chipOn: { backgroundColor: '#2563EB', borderColor: '#2563EB' },
  chipLabel: { color: Colors.light.text, fontWeight: '600' },
  chipLabelOn: { color: '#fff' },
  btn: {
    backgroundColor: '#2563EB',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  btnOff: { opacity: 0.7 },
  btnLabel: { color: '#fff', fontSize: 16, fontWeight: '600' },
  cancel: { alignItems: 'center', marginTop: 14, paddingVertical: 10 },
  cancelLabel: { color: Colors.light.textSecondary, fontSize: 15 },
});
