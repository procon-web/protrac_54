import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Colors from '@/constants/colors';
import Spacing from '@/constants/spacing';
import { firebaseExporter } from '@/utils/firebaseExport';
import { Database, Upload, CheckCircle, XCircle, AlertCircle } from 'lucide-react-native';

interface ExportProgress {
  collection: string;
  current: number;
  total: number;
  status: 'pending' | 'in_progress' | 'completed' | 'error';
  error?: string;
}

export default function FirebaseExportScreen() {
  const insets = useSafeAreaInsets();
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState<ExportProgress[]>([]);
  const [exportResult, setExportResult] = useState<{
    success: boolean;
    totalRecords: number;
    totalErrors: number;
  } | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResults, setVerificationResults] = useState<any[]>([]);

  const handleExport = async () => {
    Alert.alert(
      'Export Database',
      'This will export all data to Firebase. This may take several minutes. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Export',
          onPress: async () => {
            setIsExporting(true);
            setExportResult(null);
            setProgress([]);
            setVerificationResults([]);

            firebaseExporter.onProgress((newProgress) => {
              setProgress([...newProgress]);
            });

            try {
              const result = await firebaseExporter.exportAllData();
              setExportResult(result);
              
              if (result.success) {
                Alert.alert('Success', `Exported ${result.totalRecords} records successfully!`);
              } else {
                Alert.alert('Export Completed with Errors', `Exported ${result.totalRecords} records with ${result.totalErrors} errors.`);
              }
            } catch (error) {
              console.error('Export error:', error);
              Alert.alert('Export Failed', String(error));
            } finally {
              setIsExporting(false);
            }
          }
        }
      ]
    );
  };

  const handleVerify = async () => {
    setIsVerifying(true);
    try {
      const results = await firebaseExporter.verifyExport();
      setVerificationResults(results);
      
      const allMatch = results.every(r => r.match);
      if (allMatch) {
        Alert.alert('Verification Success', 'All collections match!');
      } else {
        Alert.alert('Verification Warning', 'Some collections have mismatches. Check details below.');
      }
    } catch (error) {
      console.error('Verification error:', error);
      Alert.alert('Verification Failed', String(error));
    } finally {
      setIsVerifying(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle size={20} color={Colors.success} />;
      case 'in_progress':
        return <ActivityIndicator size="small" color={Colors.primary} />;
      case 'error':
        return <XCircle size={20} color={Colors.error} />;
      case 'pending':
      default:
        return <AlertCircle size={20} color={Colors.textSecondary} />;
    }
  };

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      <Stack.Screen 
        options={{ 
          title: 'Firebase Export',
          headerStyle: {
            backgroundColor: Colors.surface,
          },
          headerTintColor: Colors.text,
        }} 
      />
      
      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        <View style={styles.header}>
          <Database size={48} color={Colors.primary} />
          <Text style={styles.title}>Database Export to Firebase</Text>
          <Text style={styles.subtitle}>
            Export all local database records to Firebase cloud storage
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Export Actions</Text>
          
          <TouchableOpacity
            style={[styles.button, styles.primaryButton, isExporting && styles.buttonDisabled]}
            onPress={handleExport}
            disabled={isExporting}
          >
            <Upload size={20} color={Colors.onPrimary} />
            <Text style={styles.primaryButtonText}>
              {isExporting ? 'Exporting...' : 'Start Export'}
            </Text>
          </TouchableOpacity>

          {exportResult && (
            <TouchableOpacity
              style={[styles.button, styles.secondaryButton, isVerifying && styles.buttonDisabled]}
              onPress={handleVerify}
              disabled={isVerifying}
            >
              <CheckCircle size={20} color={Colors.primary} />
              <Text style={styles.secondaryButtonText}>
                {isVerifying ? 'Verifying...' : 'Verify Export'}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {progress.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Export Progress</Text>
            {progress.map((item) => (
              <View key={item.collection} style={styles.progressItem}>
                <View style={styles.progressHeader}>
                  {getStatusIcon(item.status)}
                  <Text style={styles.collectionName}>{item.collection}</Text>
                </View>
                
                <View style={styles.progressDetails}>
                  <Text style={styles.progressText}>
                    {item.current} / {item.total} records
                  </Text>
                  {item.status === 'error' && item.error && (
                    <Text style={styles.errorText}>{item.error}</Text>
                  )}
                </View>

                {item.total > 0 && (
                  <View style={styles.progressBarContainer}>
                    <View 
                      style={[
                        styles.progressBar, 
                        {
                          width: `${(item.current / item.total) * 100}%`,
                          backgroundColor: item.status === 'error' ? Colors.error : Colors.primary
                        }
                      ]} 
                    />
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {exportResult && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Export Summary</Text>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Status:</Text>
              <Text style={[
                styles.summaryValue,
                { color: exportResult.success ? Colors.success : Colors.warning }
              ]}>
                {exportResult.success ? 'Success' : 'Completed with errors'}
              </Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Total Records:</Text>
              <Text style={styles.summaryValue}>{exportResult.totalRecords}</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Errors:</Text>
              <Text style={[
                styles.summaryValue,
                { color: exportResult.totalErrors > 0 ? Colors.error : Colors.success }
              ]}>
                {exportResult.totalErrors}
              </Text>
            </View>
          </View>
        )}

        {verificationResults.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Verification Results</Text>
            {verificationResults.map((result) => (
              <View key={result.collection} style={styles.verificationItem}>
                <View style={styles.verificationHeader}>
                  {result.match ? (
                    <CheckCircle size={20} color={Colors.success} />
                  ) : (
                    <XCircle size={20} color={Colors.warning} />
                  )}
                  <Text style={styles.collectionName}>{result.collection}</Text>
                </View>
                <View style={styles.verificationDetails}>
                  <Text style={styles.verificationText}>
                    Local: {result.localCount} | Firebase: {result.firebaseCount}
                  </Text>
                  {!result.match && (
                    <Text style={styles.warningText}>Count mismatch</Text>
                  )}
                </View>
              </View>
            ))}
          </View>
        )}

        <View style={styles.infoCard}>
          <AlertCircle size={20} color={Colors.primary} />
          <Text style={styles.infoText}>
            This process will export all users, companies, projects, buildings, todos, defects, and safety reports to Firebase Firestore.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: Spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  title: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: Colors.text,
    marginTop: Spacing.md,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: Spacing.sm,
    textAlign: 'center',
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.outline,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: 8,
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  primaryButton: {
    backgroundColor: Colors.primary,
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  primaryButtonText: {
    color: Colors.onPrimary,
    fontSize: 16,
    fontWeight: '600' as const,
  },
  secondaryButtonText: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: '600' as const,
  },
  progressItem: {
    marginBottom: Spacing.md,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  collectionName: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.text,
    textTransform: 'capitalize',
  },
  progressDetails: {
    marginLeft: 28,
  },
  progressText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  errorText: {
    fontSize: 12,
    color: Colors.error,
    marginTop: Spacing.xs,
  },
  progressBarContainer: {
    height: 4,
    backgroundColor: Colors.outline,
    borderRadius: 2,
    marginTop: Spacing.sm,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 2,
  },
  summaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  summaryLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.text,
  },
  verificationItem: {
    marginBottom: Spacing.md,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  verificationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  verificationDetails: {
    marginLeft: 28,
  },
  verificationText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  warningText: {
    fontSize: 12,
    color: Colors.warning,
    marginTop: Spacing.xs,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    backgroundColor: Colors.primaryLight,
    borderRadius: 8,
    padding: Spacing.md,
    marginBottom: Spacing.xl,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: Colors.text,
    lineHeight: 20,
  },
});
