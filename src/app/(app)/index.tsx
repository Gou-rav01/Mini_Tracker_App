import { Text, View, StyleSheet } from 'react-native';

export default function ItemsPlaceholder() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Items list coming next</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: 16,
    color: '#60646C',
  },
});
