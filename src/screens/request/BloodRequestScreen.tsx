import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const;

export default function BloodRequestScreen() {
  const [bloodType, setBloodType] = useState<string>('O+');
  const [hospital, setHospital] = useState('');
  const [notes, setNotes] = useState('');

  const submit = () => {
    if (!hospital.trim()) {
      Alert.alert('Hospital required', 'Enter a hospital or collection point.');
      return;
    }
    Alert.alert(
      'Request recorded',
      `${bloodType} · ${hospital.trim()}\n\nThis is a local preview. Connect your API to create real requests.`,
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>Blood type needed</Text>
        <View style={styles.chips}>
          {BLOOD_TYPES.map((t) => (
            <Pressable
              key={t}
              style={[styles.chip, bloodType === t && styles.chipActive]}
              onPress={() => setBloodType(t)}
            >
              <Text style={[styles.chipText, bloodType === t && styles.chipTextActive]}>{t}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.label}>Hospital / location</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. City General — ER"
          value={hospital}
          onChangeText={setHospital}
        />
        <Text style={styles.label}>Notes (optional)</Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          placeholder="Units, urgency, contact preferences…"
          value={notes}
          onChangeText={setNotes}
          multiline
        />
        <Pressable style={styles.primary} onPress={submit}>
          <Text style={styles.primaryText}>Submit request</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#ffffff' },
  scroll: { padding: 20, paddingBottom: 40 },
  label: { fontSize: 14, fontWeight: '600', color: '#991b1b', marginBottom: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#fecdd3',
  },
  chipActive: { backgroundColor: '#fee2e2', borderColor: '#f87171' },
  chipText: { fontSize: 14, fontWeight: '600', color: '#881337' },
  chipTextActive: { color: '#b91c1c' },
  input: {
    borderWidth: 1,
    borderColor: '#fecdd3',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 16,
    backgroundColor: '#ffffff',
    color: '#7f1d1d',
  },
  multiline: { minHeight: 100, textAlignVertical: 'top' },
  primary: {
    backgroundColor: '#b91c1c',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  primaryText: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
});
