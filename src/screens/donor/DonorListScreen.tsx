import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { DonorRow } from '@/utils/mockDonors';
import { MOCK_DONORS } from '@/utils/mockDonors';

function DonorCard({ item }: { item: DonorRow }) {
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.name}>{item.name}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{item.bloodType}</Text>
        </View>
      </View>
      <Text style={styles.meta}>
        {item.city} · Last donation {item.lastDonation}
      </Text>
    </View>
  );
}

export default function DonorListScreen() {
  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <FlatList
        data={MOCK_DONORS}
        keyExtractor={(d) => d.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => <DonorCard item={item} />}
        ListHeaderComponent={
          <Text style={styles.intro}>Nearby donors (sample data until API is wired).</Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff' },
  list: { padding: 16, paddingBottom: 32 },
  intro: { fontSize: 14, color: '#9f1239', marginBottom: 12 },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#fecdd3',
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: 17, fontWeight: '600', color: '#7f1d1d', flex: 1 },
  badge: {
    backgroundColor: '#fee2e2',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  badgeText: { fontWeight: '700', color: '#b91c1c', fontSize: 13 },
  meta: { marginTop: 8, fontSize: 14, color: '#881337' },
});
