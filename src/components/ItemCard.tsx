import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { formatAmount, formatDate } from '@/services/items';
import type { Item } from '@/types/item';

interface ItemCardProps {
  item: Item;
  onPress: (item: Item) => void;
  onDelete: (item: Item) => void;
}

export function ItemCard({ item, onPress, onDelete }: ItemCardProps) {
  const isDone = item.status === 'done';

  return (
    <Pressable style={styles.card} onPress={() => onPress(item)}>
      <View style={styles.row}>
        <View style={styles.content}>
          <Text style={[styles.title, isDone && styles.titleDone]} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={styles.meta}>
            {formatAmount(Number(item.amount))} · {formatDate(item.created_at)}
          </Text>
        </View>
        <View style={[styles.badge, isDone ? styles.badgeDone : styles.badgePending]}>
          <Text style={[styles.badgeText, isDone ? styles.badgeTextDone : styles.badgeTextPending]}>
            {isDone ? 'Done' : 'Pending'}
          </Text>
        </View>
      </View>
      <Pressable
        hitSlop={8}
        style={styles.deleteButton}
        onPress={(event) => {
          event.stopPropagation?.();
          onDelete(item);
        }}
      >
        <Text style={styles.deleteText}>Delete</Text>
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 14,
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.light.text,
    marginBottom: 4,
  },
  titleDone: {
    textDecorationLine: 'line-through',
    color: Colors.light.textSecondary,
  },
  meta: {
    fontSize: 13,
    color: Colors.light.textSecondary,
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgePending: {
    backgroundColor: '#FEF3C7',
  },
  badgeDone: {
    backgroundColor: '#D1FAE5',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  badgeTextPending: {
    color: '#92400E',
  },
  badgeTextDone: {
    color: '#065F46',
  },
  deleteButton: {
    alignSelf: 'flex-end',
    marginTop: 8,
  },
  deleteText: {
    color: '#DC2626',
    fontSize: 13,
    fontWeight: '500',
  },
});
