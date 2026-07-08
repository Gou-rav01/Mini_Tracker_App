import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';

import { ItemCard } from '@/components/ItemCard';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useItems } from '@/hooks/useItems';
import { signOut } from '@/services/auth';
import { deleteItem } from '@/services/items';
import type { Item } from '@/types/item';

export default function ItemsScreen() {
  const { user } = useAuth();
  const { items, setItems, isLoading, isRefreshing, error, loadItems } = useItems();

  function handleEdit(item: Item) {
    router.push({
      pathname: '/item-form',
      params: { id: item.id },
    });
  }

  function handleDelete(item: Item) {
    Alert.alert('Delete item', `Delete "${item.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteItem(item.id);
            setItems((current) => current.filter((row) => row.id !== item.id));
          } catch (err) {
            const message = err instanceof Error ? err.message : 'Failed to delete item.';
            Alert.alert('Error', message);
          }
        },
      },
    ]);
  }

  async function handleSignOut() {
    await signOut();
    router.replace('/login');
  }

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.heading}>My Items</Text>
          <Text style={styles.email}>{user?.email}</Text>
          <Text style={styles.liveBadge}>Live updates enabled</Text>
        </View>
        <Pressable onPress={handleSignOut}>
          <Text style={styles.signOut}>Sign out</Text>
        </Pressable>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={items.length === 0 ? styles.emptyList : styles.list}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={() => loadItems(true)} />
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>No items yet. Tap + to add your first bill.</Text>
        }
        renderItem={({ item }) => (
          <ItemCard item={item} onPress={handleEdit} onDelete={handleDelete} />
        )}
      />

      <Pressable style={styles.fab} onPress={() => router.push('/item-form')}>
        <Text style={styles.fabText}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  heading: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.light.text,
  },
  email: {
    fontSize: 13,
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
  liveBadge: {
    fontSize: 11,
    color: '#059669',
    marginTop: 4,
    fontWeight: '600',
  },
  signOut: {
    color: '#2563EB',
    fontSize: 14,
    fontWeight: '600',
  },
  list: {
    padding: 16,
    paddingBottom: 96,
  },
  emptyList: {
    flexGrow: 1,
    padding: 16,
    justifyContent: 'center',
  },
  emptyText: {
    textAlign: 'center',
    color: Colors.light.textSecondary,
    fontSize: 15,
  },
  error: {
    color: '#DC2626',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#FEE2E2',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  fabText: {
    color: '#fff',
    fontSize: 28,
    lineHeight: 30,
    fontWeight: '400',
  },
});
