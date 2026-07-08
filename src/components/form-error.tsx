import { StyleSheet, Text, View } from 'react-native';

export function FormError({ text }: { text: string }) {
  if (!text) return null;

  return (
    <View style={styles.box}>
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: '#FEE2E2',
    borderColor: '#FECACA',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  text: {
    color: '#991B1B',
    fontSize: 14,
  },
});
