import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar, Button, Chip, Divider, IconButton, RadioButton, SegmentedButtons, Switch, Text, TextInput } from 'react-native-paper';
import { useEffect, useMemo, useState } from 'react';
import * as ImagePicker from 'expo-image-picker';

import { useAuth } from '@/context/AuthContext';

export default function AccountScreen() {
  const { session, signOut, refreshProfile, updateProfile } = useAuth();
  const [isAvailable, setIsAvailable] = useState(session?.isAvailableDonor ?? false);
  const [tattooStatus, setTattooStatus] = useState<'yes' | 'no'>(
    session?.hadTattooInPast12Months ? 'yes' : 'no',
  );
  const [hivStatus, setHivStatus] = useState<'yes' | 'no'>(
    session?.hasTestedPositiveForHiv ? 'yes' : 'no',
  );
  const [profileImageUri, setProfileImageUri] = useState<string | null>(null);
  const [editScreen, setEditScreen] = useState<'dobGender' | 'location' | null>(null);
  const [editableDob, setEditableDob] = useState(session?.dateOfBirth ?? '');
  const [editableGender, setEditableGender] = useState<'Male' | 'Female' | 'Other'>(session?.gender ?? 'Other');
  const [editableLocation, setEditableLocation] = useState(session?.addressLine || 'Hyderabad');
  const [editablePincode, setEditablePincode] = useState(session?.pincode || '');
  const [historyType, setHistoryType] = useState<'donated' | 'received'>('donated');
  const [saving, setSaving] = useState(false);

  const genderLabel = useMemo(() => (session?.gender?.trim() ? session.gender : 'Not Specified'), [session?.gender]);
  const displayName = useMemo(() => {
    const value = session?.name?.trim() ?? '';
    if (!value) return '';
    return `${value.charAt(0).toUpperCase()}${value.slice(1)}`;
  }, [session?.name]);
  const lastDonationLabel = useMemo(() => {
    const donationDate =
      (session as { lastDonationDate?: string; lastBloodDonationDate?: string }).lastDonationDate ||
      (session as { lastDonationDate?: string; lastBloodDonationDate?: string }).lastBloodDonationDate ||
      '';
    return donationDate.trim() ? donationDate : 'No donation';
  }, [session]);
  const avatarLetter = useMemo(() => session?.name?.trim().charAt(0).toUpperCase() || 'U', [session?.name]);
  const donatedHistory = useMemo(() => session?.donatedHistory ?? [], [session?.donatedHistory]);
  const receivedHistory = useMemo(() => session?.receivedHistory ?? [], [session?.receivedHistory]);

  useEffect(() => {
    if (!session) return;
    setIsAvailable(session.isAvailableDonor);
    setEditableDob(session.dateOfBirth ?? '');
    setEditableGender(session.gender ?? 'Other');
    setEditableLocation(session.addressLine || 'Hyderabad');
    setEditablePincode(session.pincode || '');
    setProfileImageUri(session.profileImageUrl || null);
    setTattooStatus(session.hadTattooInPast12Months ? 'yes' : 'no');
    setHivStatus(session.hasTestedPositiveForHiv ? 'yes' : 'no');
  }, [session]);

  useEffect(() => {
    void refreshProfile().catch(() => {
      // Keep existing profile data if refresh fails.
    });
  }, [refreshProfile]);

  if (!session) {
    return null;
  }

  const handleProfileImagePick = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission needed', 'Please allow photo access to upload profile image.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets.length > 0) {
      const nextUri = result.assets[0].uri;
      setProfileImageUri(nextUri);
      setSaving(true);
      try {
        await updateProfile({ profileImageUrl: nextUri });
      } catch (e) {
        Alert.alert('Update failed', e instanceof Error ? e.message : 'Could not update profile image.');
      } finally {
        setSaving(false);
      }
    }
  };

  const handleUpdateDobGender = async () => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(editableDob.trim())) {
      Alert.alert('Invalid date', 'Date of birth must be in YYYY-MM-DD format.');
      return;
    }
    setSaving(true);
    try {
      await updateProfile({
        dateOfBirth: editableDob.trim(),
        gender: editableGender,
      });
      setEditScreen(null);
    } catch (e) {
      Alert.alert('Update failed', e instanceof Error ? e.message : 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateLocation = async () => {
    if (!/^[0-9]{6}$/.test(editablePincode.trim())) {
      Alert.alert('Invalid pincode', 'Pincode must be exactly 6 digits.');
      return;
    }
    setSaving(true);
    try {
      await updateProfile({
        addressLine: editableLocation.trim(),
        pincode: editablePincode.trim(),
      });
      setEditScreen(null);
    } catch (e) {
      Alert.alert('Update failed', e instanceof Error ? e.message : 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleAvailabilityChange = async (nextValue: boolean) => {
    setIsAvailable(nextValue);
    try {
      await updateProfile({ isAvailableDonor: nextValue });
    } catch (e) {
      setIsAvailable(session.isAvailableDonor);
      Alert.alert('Update failed', e instanceof Error ? e.message : 'Could not update availability.');
    }
  };

  const handleTattooChange = async (nextValue: 'yes' | 'no') => {
    const previous = tattooStatus;
    setTattooStatus(nextValue);
    try {
      await updateProfile({ hadTattooInPast12Months: nextValue === 'yes' });
    } catch (e) {
      setTattooStatus(previous);
      Alert.alert('Update failed', e instanceof Error ? e.message : 'Could not update tattoo status.');
    }
  };

  const handleHivChange = async (nextValue: 'yes' | 'no') => {
    const previous = hivStatus;
    setHivStatus(nextValue);
    try {
      await updateProfile({ hasTestedPositiveForHiv: nextValue === 'yes' });
    } catch (e) {
      setHivStatus(previous);
      Alert.alert('Update failed', e instanceof Error ? e.message : 'Could not update HIV status.');
    }
  };

  if (editScreen === 'dobGender') {
    return (
      <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
        <View style={styles.editScreenWrap}>
          <Text style={styles.editScreenTitle}>Edit Date and Gender</Text>
          <TextInput
            mode="outlined"
            label="Date of Birth"
            value={editableDob}
            onChangeText={setEditableDob}
            placeholder="YYYY-MM-DD"
            style={styles.fullInput}
          />
          <Text style={styles.editFieldLabel}>Gender</Text>
          <SegmentedButtons
            value={editableGender}
            onValueChange={(value) => setEditableGender(value as 'Male' | 'Female' | 'Other')}
            buttons={[
              { value: 'Male', label: 'Male' },
              { value: 'Female', label: 'Female' },
              { value: 'Other', label: 'Other' },
            ]}
          />
          <Button
            mode="contained"
            style={styles.updateBtn}
            buttonColor="#b91c1c"
            loading={saving}
            disabled={saving}
            onPress={handleUpdateDobGender}
          >
            Update
          </Button>
          <Button mode="text" textColor="#6b7280" onPress={() => setEditScreen(null)}>
            Cancel
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  if (editScreen === 'location') {
    return (
      <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
        <View style={styles.editScreenWrap}>
          <Text style={styles.editScreenTitle}>Edit Location</Text>
          <TextInput
            mode="outlined"
            label="Location"
            value={editableLocation}
            onChangeText={setEditableLocation}
            style={styles.fullInput}
          />
          <TextInput
            mode="outlined"
            label="Pincode"
            value={editablePincode}
            onChangeText={setEditablePincode}
            keyboardType="number-pad"
            maxLength={6}
            style={styles.fullInput}
          />
          <Button
            mode="contained"
            style={styles.updateBtn}
            buttonColor="#b91c1c"
            loading={saving}
            disabled={saving}
            onPress={handleUpdateLocation}
          >
            Update
          </Button>
          <Button mode="text" textColor="#6b7280" onPress={() => setEditScreen(null)}>
            Cancel
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.headerBlock}>
          <View style={styles.avatarWrap}>
            {profileImageUri ? (
              <Avatar.Image size={106} source={{ uri: profileImageUri }} style={styles.avatar} />
            ) : (
              <Avatar.Text size={106} label={avatarLetter} style={styles.avatar} color="#ffffff" />
            )}
            <IconButton
              icon="pencil"
              size={18}
              mode="contained"
              containerColor="#fef9c3"
              iconColor="#111111"
              style={styles.avatarEdit}
              onPress={handleProfileImagePick}
            />
          </View>
          <Text variant="headlineSmall" style={styles.name}>
            {displayName}
          </Text>
          <Text style={styles.phone}>{session.phoneNumber}</Text>
          <Chip style={styles.groupChip} textStyle={styles.groupChipText} compact>
            {session.bloodGroup}
          </Chip>
        </View>

        <Divider style={styles.divider} />

        <View style={styles.rowBetween}>
          <Text style={styles.sectionTitle}>Available as donor</Text>
          <Switch value={isAvailable} onValueChange={handleAvailabilityChange} />
        </View>

        <Divider style={styles.divider} />

        <View style={styles.rowBetween}>
          <Text style={styles.sectionTitle}>Last Blood Donation Date</Text>
          <Text style={styles.infoText}>{lastDonationLabel}</Text>
        </View>

        <Divider style={styles.divider} />

        <View style={styles.cardSection}>
          <View style={styles.cardHeadingRow}>
            <View style={styles.columnsWrap}>
              <View style={styles.dualColumnRow}>
                <View style={styles.columnBlock}>
                  <Text style={styles.mutedTitle}>Date of Birth</Text>
                </View>
                <View style={styles.columnBlock}>
                  <Text style={styles.mutedTitle}>Gender</Text>
                </View>
              </View>
            </View>
            <IconButton
              icon="pencil"
              mode="contained-tonal"
              size={18}
              iconColor="#111111"
              containerColor="#fef9c3"
              onPress={() => setEditScreen('dobGender')}
            />
          </View>
          <View style={styles.cardHeadingRowTight}>
            <View style={styles.columnsWrap}>
              <View style={styles.dualColumnRow}>
                <View style={styles.columnBlock}>
                  <Text style={styles.infoText}>{editableDob || session.dateOfBirth}</Text>
                </View>
                <View style={styles.columnBlock}>
                  <Text style={styles.infoText}>{editableGender || genderLabel}</Text>
                </View>
              </View>
            </View>
            <View style={styles.editSpacer} />
          </View>
        </View>

        <Divider style={styles.divider} />

        <View style={styles.cardSection}>
          <View style={styles.cardHeadingRow}>
            <Text style={styles.sectionTitle}>Location</Text>
            <IconButton
              icon="pencil"
              mode="contained-tonal"
              size={18}
              iconColor="#111111"
              containerColor="#fef9c3"
              onPress={() => setEditScreen('location')}
            />
          </View>
          <Text style={styles.infoText}>
            {editablePincode ? `${editableLocation} - ${editablePincode}` : editableLocation}
          </Text>
        </View>

        <Divider style={styles.divider} />

        <View style={styles.questionBlock}>
          <Text style={styles.sectionTitle}>Did you get tattoo in past 12 months?</Text>
          <RadioButton.Group onValueChange={(value) => void handleTattooChange(value as 'yes' | 'no')} value={tattooStatus}>
            <View style={styles.radioRow}>
              <View style={styles.radioItem}>
                <RadioButton value="yes" />
                <Text style={styles.radioLabel}>Yes</Text>
              </View>
              <View style={styles.radioItem}>
                <RadioButton value="no" />
                <Text style={styles.radioLabel}>No</Text>
              </View>
            </View>
          </RadioButton.Group>
        </View>

        <View style={styles.questionBlock}>
          <Text style={styles.sectionTitle}>Have you ever tested positive for HIV?</Text>
          <RadioButton.Group onValueChange={(value) => void handleHivChange(value as 'yes' | 'no')} value={hivStatus}>
            <View style={styles.radioRow}>
              <View style={styles.radioItem}>
                <RadioButton value="yes" />
                <Text style={styles.radioLabel}>Yes</Text>
              </View>
              <View style={styles.radioItem}>
                <RadioButton value="no" />
                <Text style={styles.radioLabel}>No</Text>
              </View>
            </View>
          </RadioButton.Group>
        </View>

        <Divider style={styles.divider} />

        <View style={styles.cardSection}>
          <Text style={styles.sectionTitle}>Blood DOT History</Text>
          <SegmentedButtons
            value={historyType}
            onValueChange={(value) => setHistoryType(value as 'donated' | 'received')}
            style={styles.historyTabs}
            buttons={[
              { value: 'donated', label: 'Donated Blood' },
              { value: 'received', label: 'Received Blood' },
            ]}
          />
          {historyType === 'donated'
            ? donatedHistory.map((item, idx) => (
                <View key={`${item.date}-${idx}`} style={styles.historyCard}>
                  <Text style={styles.historyDate}>{item.date}</Text>
                  <Text style={styles.historyLocation}>{item.location}</Text>
                  <Text style={styles.historyMeta}>{`Seeker: ${item.seekerName ?? '-'} • ${item.units ?? '-'}`}</Text>
                  <Text style={styles.historyStatus}>{item.status}</Text>
                </View>
              ))
            : receivedHistory.map((item, idx) => (
                <View key={`${item.date}-${idx}`} style={styles.historyCard}>
                  <Text style={styles.historyDate}>{item.date}</Text>
                  <Text style={styles.historyLocation}>{item.location}</Text>
                  <Text style={styles.historyMeta}>{`Donor: ${item.donorName ?? '-'} • ${item.units ?? '-'}`}</Text>
                  <Text style={styles.historyStatus}>{item.status}</Text>
                </View>
              ))}
          {(historyType === 'donated' ? donatedHistory : receivedHistory).length === 0 ? (
            <Text style={styles.emptyHistory}>No completed history yet.</Text>
          ) : null}
        </View>

        <Button mode="outlined" onPress={signOut} style={styles.signoutBtn} textColor="#b91c1c">
          Sign out
        </Button>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff' },
  scroll: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 24 },
  headerBlock: { alignItems: 'center' },
  avatarWrap: { position: 'relative', marginBottom: 10 },
  avatar: { backgroundColor: '#b91c1c' },
  avatarEdit: { position: 'absolute', right: -6, bottom: -6, margin: 0 },
  name: { color: '#111827', fontWeight: '700', fontSize: 24 },
  phone: { marginTop: 4, fontSize: 14, color: '#6b7280' },
  groupChip: { marginTop: 10, backgroundColor: '#b91c1c' },
  groupChipText: { color: '#ffffff', fontWeight: '700', fontSize: 15 },
  divider: { marginVertical: 16, backgroundColor: '#e5e7eb' },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: '#111827', flex: 1, paddingRight: 16 },
  cardSection: { gap: 6 },
  cardHeadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardHeadingRowTight: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: -4,
  },
  columnsWrap: { flex: 1 },
  dualColumnRow: { flexDirection: 'row', alignItems: 'flex-start' },
  columnBlock: { width: '50%', alignItems: 'flex-start' },
  editSpacer: { width: 40, height: 40 },
  mutedTitle: { color: '#6b7280', fontSize: 13, fontWeight: '600' },
  infoText: { color: '#111827', fontSize: 14, fontWeight: '600' },
  editScreenWrap: { flex: 1, paddingHorizontal: 20, paddingTop: 18, gap: 14 },
  editScreenTitle: { fontSize: 20, fontWeight: '700', color: '#111827', marginBottom: 6 },
  editFieldLabel: { fontSize: 14, fontWeight: '600', color: '#4b5563', marginTop: 4 },
  fullInput: { backgroundColor: '#ffffff' },
  updateBtn: { marginTop: 12 },
  questionBlock: { marginTop: 4 },
  historyTabs: { marginTop: 8, marginBottom: 8 },
  historyCard: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 8,
  },
  historyDate: { color: '#6b7280', fontSize: 12, marginBottom: 2 },
  historyLocation: { color: '#111827', fontSize: 14, fontWeight: '600' },
  historyMeta: { color: '#4b5563', fontSize: 12, marginTop: 2 },
  historyStatus: { color: '#15803d', fontSize: 12, marginTop: 2, fontWeight: '600' },
  emptyHistory: { color: '#6b7280', fontSize: 13, marginTop: 6 },
  radioRow: { flexDirection: 'row', marginTop: 4, gap: 16 },
  radioItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radioLabel: { color: '#6b7280', fontSize: 14 },
  signoutBtn: { marginTop: 22, borderColor: '#b91c1c' },
});
