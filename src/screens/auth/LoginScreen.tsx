import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View, Image } from 'react-native';
import { Button, Card, Dialog, HelperText, Portal, TextInput } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/context/AuthContext';
import type { AuthStackParamList } from '@/navigation/types';

type LoginNav = NativeStackNavigationProp<AuthStackParamList, 'Login'>;

export default function LoginScreen() {
  const navigation = useNavigation<LoginNav>();
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showLoginFailedAlert, setShowLoginFailedAlert] = useState(false);
  const [loginFailedMessage, setLoginFailedMessage] = useState('');

  const onSubmit = async () => {
    try {
      setSubmitting(true);
      await signIn(email, password);
    } catch (e) {
      setLoginFailedMessage(e instanceof Error ? e.message : 'Try again.');
      setShowLoginFailedAlert(true);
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
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.form}>
            <Image source={require('../../../assets/images/blooddot-logo.png')} style={styles.logo} resizeMode="contain" />
            <Text style={styles.title}>Welcome to Blood DOT</Text>
            <Text style={styles.subtitle}>
              Join our Blood DOT community to find a donor or become a donor.
            </Text>
            <Card mode="contained" style={styles.card}>
              <Card.Content>
                <TextInput
                  mode="outlined"
                  label="Email"
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="email-address"
                  placeholder="you@example.com"
                  value={email}
                  onChangeText={setEmail}
                  disabled={submitting}
                />
                <TextInput
                  mode="outlined"
                  label="Password"
                  placeholder="••••••••"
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
                <HelperText type="info" visible>
                  Login with your email and password.
                </HelperText>
                <Button mode="contained" onPress={onSubmit} loading={submitting} disabled={submitting}>
                  Login
                </Button>
                <Button mode="text" className='pt-5' onPress={() => navigation.navigate('Register')} disabled={submitting}>
                <Text className="pt-5 text-black">
                    New to here?{" "}
                    <Text className="text-red-600">
                     Register
                    </Text>
                </Text>
                </Button>
              </Card.Content>
            </Card>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      <Portal>
        <Dialog visible={showLoginFailedAlert} onDismiss={() => setShowLoginFailedAlert(false)}>
          <Dialog.Title>Login Failed</Dialog.Title>
          <Dialog.Content>
            <Text>{loginFailedMessage}</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowLoginFailedAlert(false)} textColor="#b91c1c">
              Try Again
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#ffffff' },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, paddingBottom: 24 },
  form: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
    justifyContent: 'center'
  },
  logo: { width: 330, height: 120, alignSelf: 'center', marginBottom: 16 },
  title: { fontSize: 28, fontWeight: '700', color: '#111827', textAlign: 'center' },
  subtitle: { fontSize: 14, color: '#4b5563', textAlign: 'center', marginTop: 8, marginBottom: 18, lineHeight: 21 },
  card: { backgroundColor: '#ffffff' },
  inputGap: { marginTop: 12, marginBottom: 2 },
});
