import { View, StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import { CloudOff, Cloud, RefreshCw } from 'lucide-react-native';
import { useApp } from '@/contexts/AppContext';
import Colors from '@/constants/colors';
import Spacing from '@/constants/spacing';
import { useState } from 'react';

export default function SyncStatusIndicator() {
  const { isOnline, syncQueue, processSyncQueue } = useApp();
  const [isSyncing, setIsSyncing] = useState(false);

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      await processSyncQueue();
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <View style={styles.container}>
      <Pressable
        style={[
          styles.indicator,
          !isOnline && styles.offline,
        ]}
        onPress={syncQueue.length > 0 ? handleSync : undefined}
        disabled={isSyncing}
      >
        {!isOnline ? (
          <CloudOff size={20} color={Colors.surface} />
        ) : isSyncing ? (
          <ActivityIndicator size="small" color={Colors.surface} />
        ) : syncQueue.length > 0 ? (
          <RefreshCw size={20} color={Colors.surface} />
        ) : (
          <Cloud size={20} color={Colors.surface} />
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginRight: Spacing.md,
  },
  indicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.success,
  },
  offline: {
    backgroundColor: Colors.danger,
  },

});
