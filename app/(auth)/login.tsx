import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Fingerprint } from 'lucide-react-native';
import Button from '@/components/Button';
import Input from '@/components/Input';
import Colors from '@/constants/colors';
import Spacing, { radius } from '@/constants/spacing';
import { useAuth } from '@/contexts/AuthContext';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const { login, loginWithBiometric, biometricEnabled, enableBiometric, disableBiometric, isFirebaseEnabled } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter email and password');
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
    } catch (error) {
      Alert.alert('Login Failed', error instanceof Error ? error.message : 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleBiometricLogin = async () => {
    try {
      await loginWithBiometric();
    } catch (error) {
      Alert.alert('Biometric Failed', error instanceof Error ? error.message : 'Authentication failed');
    }
  };

  const toggleBiometric = async (value: boolean) => {
    try {
      if (value) {
        await enableBiometric();
      } else {
        await disableBiometric();
      }
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Failed to toggle biometric');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { paddingTop: insets.top }]}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.logoContainer}>
          <View style={styles.logoPlaceholder} />
          <Text style={styles.appTitle}>ProTrac</Text>
          <Text style={styles.subtitle}>Project Management System</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Sign In</Text>

          <Input
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="demo@protrac.com"
            keyboardType="email-address"
            autoCapitalize="none"
            testID="email-input"
          />

          <Input
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Enter password"
            secureTextEntry
            testID="password-input"
          />

          <Button
            title="Sign In"
            onPress={handleLogin}
            loading={loading}
            fullWidth
            testID="login-button"
          />

          {Platform.OS !== 'web' && (
            <>
              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>OR</Text>
                <View style={styles.dividerLine} />
              </View>

              {biometricEnabled ? (
                <Button
                  title="Use Biometric"
                  onPress={handleBiometricLogin}
                  variant="outline"
                  fullWidth
                  testID="biometric-button"
                />
              ) : null}

              <View style={styles.biometricToggle}>
                <View style={styles.biometricLabel}>
                  <Fingerprint size={20} color={Colors.textPrimary} />
                  <Text style={styles.biometricText}>Enable Biometric Login</Text>
                </View>
                <Switch
                  value={biometricEnabled}
                  onValueChange={toggleBiometric}
                  trackColor={{ false: Colors.outline, true: Colors.primary }}
                  testID="biometric-toggle"
                />
              </View>
            </>
          )}

          <View style={styles.footer}>
            <Text style={styles.footerText}>Don&apos;t have an account? </Text>
            <Button
              title="Sign Up"
              onPress={() => router.push('/(auth)/register')}
              variant="outline"
              testID="register-link-button"
              style={styles.linkButton}
            />
          </View>

          <Text style={styles.hint}>
            Demo credentials:{'\n'}
            Email: demo@protrac.com{'\n'}
            Password: demo123{'\n'}{'\n'}
            Superuser:{'\n'}
            Email: superuser@demo.com{'\n'}
            Password: 123456
          </Text>

          {isFirebaseEnabled && (
            <View style={styles.firebaseInfo}>
              <Text style={styles.firebaseInfoText}>✓ Firebase Auth Enabled</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: Spacing.xxl,
  },
  logoPlaceholder: {
    width: 80,
    height: 80,
    backgroundColor: Colors.primary,
    borderRadius: 20,
    marginBottom: Spacing.lg,
  },
  appTitle: {
    fontSize: 32,
    fontWeight: 'bold' as const,
    color: Colors.primary,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: radius.md,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.outline,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.xl,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: Spacing.xl,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.outline,
  },
  dividerText: {
    marginHorizontal: Spacing.lg,
    color: Colors.textSecondary,
    fontSize: 12,
  },
  biometricToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.xl,
    paddingVertical: Spacing.md,
  },
  biometricLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  biometricText: {
    fontSize: 14,
    color: Colors.textPrimary,
  },
  hint: {
    marginTop: Spacing.xl,
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.lg,
  },
  footerText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  linkButton: {
    minHeight: 32,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
  },
  firebaseInfo: {
    marginTop: Spacing.lg,
    padding: Spacing.sm,
    backgroundColor: '#D4EDDA',
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: '#28A745',
  },
  firebaseInfoText: {
    fontSize: 12,
    color: '#155724',
    textAlign: 'center',
    fontWeight: '500' as const,
  },
});
