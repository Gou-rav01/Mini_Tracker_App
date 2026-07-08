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

import { ErrorBanner } from '@/components/ErrorBanner';
import { Colors } from '@/constants/theme';
import { createItem, fetchItems, updateItem } from '@/services/items';
import { useAuth } from '@/hooks/useAuth';
import type { ItemStatus } from '@/types/item';

export default function ItemFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { user } = useAuth();
  const isEditing = Boolean(id);

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [status, setStatus] = useState<ItemStatus>('pending');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(isEditing);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!id) {
      return;
    }

    async function loadItem() {
      try {
        const items = await fetchItems();
        const item = items.find((row) => row.id === id);

        if (!item) {
          setError('Item not found.');
          return;
        }

        setTitle(item.title);
        setAmount(String(item.amount));
        setStatus(item.status);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load item.';
        setError(message);
      } finally {
        setIsLoading(false);
      }
    }

    loadItem();
  }, [id]);

  async function handleSubmit() {
    setError('');

    if (!title.trim()) {
      setError('Title is required.');
      return;
    }

    const parsedAmount = Number(amount);
    if (Number.isNaN(parsedAmount) || parsedAmount < 0) {
      setError('Enter a valid amount (0 or greater).');
      return;
    }

    if (!user) {
      setError('You must be signed in.');
      return;
    }

    setIsSubmitting(true);

    try {
      if (isEditing && id) {
        await updateItem(id, {
          title,
          amount: parsedAmount,
          status,
        });
      } else {
        await createItem(user.id, {
          title,
          amount: parsedAmount,
          status,
        });
      }

      router.back();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save item.';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.heading}>{isEditing ? 'Edit item' : 'New item'}</Text>

        <ErrorBanner message={error} />

        <Text style={styles.label}>Title</Text>
        <TextInput
          placeholder="e.g. Electric bill"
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
          {(['pending', 'done'] as ItemStatus[]).map((value) => {
            const selected = status === value;
            return (
              <Pressable
                key={value}
                style={[styles.statusChip, selected && styles.statusChipSelected]}
                onPress={() => setStatus(value)}
              >
                <Text style={[styles.statusChipText, selected && styles.statusChipTextSelected]}>
                  {value === 'pending' ? 'Pending' : 'Done'}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable
          disabled={isSubmitting}
          style={[styles.button, isSubmitting && styles.buttonDisabled]}
          onPress={handleSubmit}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>{isEditing ? 'Save changes' : 'Create item'}</Text>
          )}
        </Pressable>

        <Pressable
          style={styles.cancelButton}
          onPress={() => {
            if (router.canGoBack()) {
              router.back();
            } else {
              router.replace('/(app)');
            }
          }}
        >
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: 20,
  },
  heading: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.light.text,
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 6,
  },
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
  statusRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 24,
  },
  statusChip: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#fff',
  },
  statusChipSelected: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  statusChipText: {
    color: Colors.light.text,
    fontWeight: '600',
  },
  statusChipTextSelected: {
    color: '#fff',
  },
  button: {
    backgroundColor: '#2563EB',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    alignItems: 'center',
    marginTop: 14,
    paddingVertical: 10,
  },
  cancelText: {
    color: Colors.light.textSecondary,
    fontSize: 15,
  },
});
