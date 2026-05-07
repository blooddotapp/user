import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, Menu, Switch, Text, TextInput } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/context/AuthContext';
import type { AuthStackParamList } from '@/navigation/types';

type RegisterNav = NativeStackNavigationProp<AuthStackParamList, 'Register'>;
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const;
type BloodGroup = (typeof BLOOD_GROUPS)[number];
const GENDERS = ['Male', 'Female', 'Other'] as const;
type Gender = (typeof GENDERS)[number];

export default function RegisterScreen() {
  const navigation = useNavigation<RegisterNav>();
  const { signUp } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup | ''>('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState<Gender | ''>('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isAvailableDonor, setIsAvailableDonor] = useState(true);
  const [addressLine, setAddressLine] = useState('');
  const [pincode, setPincode] = useState('');
  const [bloodMenuVisible, setBloodMenuVisible] = useState(false);
  const [genderMenuVisible, setGenderMenuVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async () => {
    if (!bloodGroup) {
      Alert.alert('Blood group required', 'Please select your blood group.');
      return;
    }
    if (!gender) {
      Alert.alert('Gender required', 'Please select your gender.');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth)) {
      Alert.alert('Invalid date of birth', 'Use format YYYY-MM-DD.');
      return;
    }
    if (!/^[0-9]{10}$/.test(phoneNumber)) {
      Alert.alert('Invalid phone number', 'Phone number must be exactly 10 digits.');
      return;
    }
    if (!/^[0-9]{6}$/.test(pincode)) {
      Alert.alert('Invalid pincode', 'Pincode must be exactly 6 digits.');
      return;
    }
    try {
      setSubmitting(true);
      await signUp({
        name,
        email,
        password,
        bloodGroup,
        dateOfBirth,
        gender,
        phoneNumber,
        isAvailableDonor,
        addressLine,
        pincode,
      });
    } catch (e) {
      Alert.alert('Could not register', e instanceof Error ? e.message : 'Try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 24 : 0}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.form} keyboardShouldPersistTaps="handled">
          <Card mode="contained" style={styles.card}>
            <Card.Content>
              <Text variant="titleMedium" style={styles.formTitle}>
                Register
              </Text>
              <TextInput mode="outlined" label="Name" value={name} onChangeText={setName} disabled={submitting} />
              <TextInput
                mode="outlined"
                label="Email"
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
                disabled={submitting}
                style={styles.inputGap}
              />
              <TextInput
                mode="outlined"
                label="Phone Number"
                keyboardType="phone-pad"
                value={phoneNumber}
                onChangeText={(value) => setPhoneNumber(value.replace(/\D/g, '').slice(0, 10))}
                disabled={submitting}
                style={styles.inputGap}
              />
              <TextInput
                mode="outlined"
                label="Date of Birth"
                placeholder="YYYY-MM-DD"
                value={dateOfBirth}
                onChangeText={setDateOfBirth}
                disabled={submitting}
                style={styles.inputGap}
              />
              <Menu
                visible={bloodMenuVisible}
                onDismiss={() => setBloodMenuVisible(false)}
                anchor={
                  <Pressable onPress={() => setBloodMenuVisible(true)} disabled={submitting}>
                    <View pointerEvents="none">
                      <TextInput
                        mode="outlined"
                        label="Blood Group"
                        value={bloodGroup}
                        placeholder="Select blood group"
                        editable={false}
                        right={<TextInput.Icon icon="menu-down" />}
                        style={styles.inputGap}
                        disabled={submitting}
                      />
                    </View>
                  </Pressable>
                }
              >
                {BLOOD_GROUPS.map((group) => (
                  <Menu.Item
                    key={group}
                    onPress={() => {
                      setBloodGroup(group);
                      setBloodMenuVisible(false);
                    }}
                    title={group}
                  />
                ))}
              </Menu>
              <Menu
                visible={genderMenuVisible}
                onDismiss={() => setGenderMenuVisible(false)}
                anchor={
                  <Pressable onPress={() => setGenderMenuVisible(true)} disabled={submitting}>
                    <View pointerEvents="none">
                      <TextInput
                        mode="outlined"
                        label="Gender"
                        value={gender}
                        placeholder="Select gender"
                        editable={false}
                        right={<TextInput.Icon icon="menu-down" />}
                        style={styles.inputGap}
                        disabled={submitting}
                      />
                    </View>
                  </Pressable>
                }
              >
                {GENDERS.map((item) => (
                  <Menu.Item
                    key={item}
                    onPress={() => {
                      setGender(item);
                      setGenderMenuVisible(false);
                    }}
                    title={item}
                  />
                ))}
              </Menu>
              <TextInput
                mode="outlined"
                label="Password"
                secureTextEntry={!showPassword}
                right={
                  <TextInput.Icon
                    icon={showPassword ? 'eye-off' : 'eye'}
                    onPress={() => setShowPassword((prev) => !prev)}
                  />
                }
                value={password}
                onChangeText={setPassword}
                disabled={submitting}
                style={styles.inputGap}
              />
              <TextInput
                mode="outlined"
                label="Address"
                value={addressLine}
                onChangeText={setAddressLine}
                disabled={submitting}
                style={styles.inputGap}
              />
              <TextInput
                mode="outlined"
                label="Pincode"
                keyboardType="number-pad"
                value={pincode}
                onChangeText={(value) => setPincode(value.replace(/\D/g, '').slice(0, 6))}
                disabled={submitting}
                style={styles.inputGap}
              />
              <View style={styles.toggleRow}>
                <Text variant="bodyMedium">Available as donor</Text>
                <Switch value={isAvailableDonor} onValueChange={setIsAvailableDonor} disabled={submitting} />
              </View>
              <Button mode="contained" style={styles.submit} onPress={onSubmit} loading={submitting} disabled={submitting}>
                Create Account
              </Button>
              <Button mode="text" onPress={() => navigation.navigate('Login')} disabled={submitting}>
              <Text>
                <Text style={{ color: "black" }}>
                  Already have an account?{" "}
             </Text>
              <Text style={{ color: "#ef4444", fontWeight: "600" }}>
                  Login
              </Text>
            </Text>
              </Button>
            </Card.Content>
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#ffffff' },
  flex: { flex: 1 },
  form: {
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  card: { backgroundColor: '#ffffff' },
  formTitle: { marginBottom: 12 },
  inputGap: { marginTop: 12 },
  toggleRow: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  submit: { marginTop: 16 },
});
