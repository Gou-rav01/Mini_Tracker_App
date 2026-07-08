import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  StatusBar as RNStatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { ItemRow } from '@/components/item-row';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useItems } from '@/hooks/useItems';
import { signOut } from '@/services/auth';
import { removeItem } from '@/services/items';
import type { Item } from '@/types/item';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function ItemsScreen() {
  const { user } = useAuth();
  const { items, setItems, loading, refreshing, error, refresh } = useItems(user?.id);
  const insets = useSafeAreaInsets();
  function openEdit(item: Item) {
    router.push({ pathname: '/item-form', params: { id: item.id } });
  }

  function confirmDelete(item: Item) {
    Alert.alert('Delete', `Remove "${item.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await removeItem(item.id);
            setItems((prev) => prev.filter((i) => i.id !== item.id));
          } catch (e) {
            Alert.alert('Error', e instanceof Error ? e.message : 'Delete failed');
          }
        },
      },
    ]);
  }

  function confirmLogout() {
    Alert.alert('Sign out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          router.replace('/login');
        },
      },
    ]);
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      {Platform.OS === 'android' && (
        <RNStatusBar barStyle="dark-content" backgroundColor="#fff" />
      )}
      <StatusBar style="dark" />
      <View style={[styles.headerSection, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <View>
            <Text style={styles.heading}>My Items</Text>
            <Text style={styles.email}>{user?.email}</Text>
          </View>
          <Pressable style={styles.logoutBtn} onPress={confirmLogout}>
            <Text style={styles.logoutBtnText}>Sign out</Text>
          </Pressable>
        </View>
      </View>

      {error ? <Text style={styles.err}>{error}</Text> : null}

      <FlatList
        data={items}
        keyExtractor={(i) => i.id}
        contentContainerStyle={items.length ? styles.list : styles.listEmpty}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => refresh(true)} />}
        ListEmptyComponent={<Text style={styles.empty}>Nothing here yet. Tap + to add one.</Text>}
        renderItem={({ item }) => (
          <ItemRow item={item} onPress={openEdit} onDelete={confirmDelete} />
        )}
      />

      <Pressable style={styles.fab} onPress={() => router.push('/item-form')}>
        <Text style={styles.fabLabel}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: '#F9FAFB' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F9FAFB' },
  headerSection: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
  },
  heading: { fontSize: 22, fontWeight: '700', color: Colors.light.text },
  email: { fontSize: 13, color: Colors.light.textSecondary, marginTop: 2 },
  logoutBtn: {
    borderWidth: 1,
    borderColor: '#DC2626',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#fff',
  },
  logoutBtnText: { color: '#DC2626', fontSize: 14, fontWeight: '600' },
  list: { padding: 16, paddingBottom: 96 },
  listEmpty: { flexGrow: 1, padding: 16, justifyContent: 'center' },
  empty: { textAlign: 'center', color: Colors.light.textSecondary, fontSize: 15 },
  err: {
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
  fabLabel: { color: '#fff', fontSize: 28, lineHeight: 30 },
});
