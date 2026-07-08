import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { money, shortDate } from '@/services/items';
import type { Item } from '@/types/item';

type Props = {
  item: Item;
  onPress: (item: Item) => void;
  onDelete: (item: Item) => void;
};

export function ItemRow({ item, onPress, onDelete }: Props) {
  const done = item.status === 'done';

  return (
    <Pressable style={styles.card} onPress={() => onPress(item)}>
      <View style={styles.row}>
        <View style={styles.main}>
          <Text style={[styles.title, done && styles.titleDone]} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={styles.sub}>
            {money(Number(item.amount))} · {shortDate(item.created_at)}
          </Text>
        </View>
        <View style={[styles.pill, done ? styles.pillDone : styles.pillPending]}>
          <Text style={[styles.pillText, done ? styles.pillTextDone : styles.pillTextPending]}>
            {done ? 'Done' : 'Pending'}
          </Text>
        </View>
      </View>
      <View style={styles.actions}>
        <Pressable
          hitSlop={8}
          onPress={(e) => {
            e.stopPropagation?.();
            onPress(item);
          }}
        >
          <Text style={styles.edit}>Edit</Text>
        </Pressable>
        <Pressable
          hitSlop={8}
          onPress={(e) => {
            e.stopPropagation?.();
            onDelete(item);
          }}
        >
          <Text style={styles.delete}>Delete</Text>
        </Pressable>
      </View>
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
  main: {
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
  sub: {
    fontSize: 13,
    color: Colors.light.textSecondary,
  },
  pill: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  pillPending: {
    backgroundColor: '#FEF3C7',
  },
  pillDone: {
    backgroundColor: '#D1FAE5',
  },
  pillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  pillTextPending: {
    color: '#92400E',
  },
  pillTextDone: {
    color: '#065F46',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 16,
    marginTop: 8,
  },
  edit: {
    color: '#2563EB',
    fontSize: 13,
  },
  delete: {
    color: '#DC2626',
    fontSize: 13,
  },
});
