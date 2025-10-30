import { View, Text, StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import { Cloud, CloudRain, CloudSnow, Sun, Wind, AlertTriangle, RefreshCw } from 'lucide-react-native';
import Colors from '@/constants/colors';
import Spacing, { radius } from '@/constants/spacing';
import { WeatherData } from '@/types';

type Props = {
  weather: WeatherData | null;
  loading?: boolean;
  onRefresh?: () => void;
  onLogDelay?: () => void;
  showDelayButton?: boolean;
};

export default function WeatherCard({ weather, loading, onRefresh, onLogDelay, showDelayButton }: Props) {
  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="small" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading weather...</Text>
      </View>
    );
  }

  if (!weather) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Weather data unavailable</Text>
        {onRefresh && (
          <Pressable style={styles.refreshButton} onPress={onRefresh}>
            <RefreshCw size={16} color={Colors.primary} />
            <Text style={styles.refreshText}>Retry</Text>
          </Pressable>
        )}
      </View>
    );
  }

  const getWeatherIcon = () => {
    const condition = weather.mainCondition.toLowerCase();
    if (condition.includes('rain')) return <CloudRain size={32} color={Colors.primary} />;
    if (condition.includes('snow')) return <CloudSnow size={32} color={Colors.primary} />;
    if (condition.includes('cloud')) return <Cloud size={32} color={Colors.primary} />;
    return <Sun size={32} color={Colors.primary} />;
  };

  const shouldShowWarning = () => {
    return (
      weather.mainCondition === 'Thunderstorm' ||
      (weather.mainCondition === 'Rain' && weather.windSpeed > 10) ||
      weather.windSpeed > 15 ||
      weather.temperature > 38 ||
      weather.visibility < 1000
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.iconContainer}>{getWeatherIcon()}</View>
        <View style={styles.mainInfo}>
          <Text style={styles.temperature}>{weather.temperature}°C</Text>
          <Text style={styles.description}>
            {weather.description.charAt(0).toUpperCase() + weather.description.slice(1)}
          </Text>
          <Text style={styles.feelsLike}>Feels like {weather.feelsLike}°C</Text>
        </View>
        {onRefresh && (
          <Pressable style={styles.refreshIconButton} onPress={onRefresh}>
            <RefreshCw size={20} color={Colors.textSecondary} />
          </Pressable>
        )}
      </View>

      <View style={styles.details}>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Humidity</Text>
          <Text style={styles.detailValue}>{weather.humidity}%</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Wind</Text>
          <Text style={styles.detailValue}>{weather.windSpeed} m/s</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Visibility</Text>
          <Text style={styles.detailValue}>{(weather.visibility / 1000).toFixed(1)} km</Text>
        </View>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Pressure</Text>
          <Text style={styles.detailValue}>{weather.pressure} hPa</Text>
        </View>
      </View>

      {shouldShowWarning() && (
        <View style={styles.warning}>
          <AlertTriangle size={16} color={Colors.danger} />
          <Text style={styles.warningText}>Adverse weather conditions - consider delays</Text>
        </View>
      )}

      {showDelayButton && onLogDelay && (
        <Pressable style={styles.delayButton} onPress={onLogDelay}>
          <Wind size={16} color={Colors.primary} />
          <Text style={styles.delayButtonText}>Log Weather Delay</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderRadius: radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.outline,
  },
  loadingText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginTop: Spacing.sm,
  },
  errorText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  refreshButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.sm,
    paddingVertical: Spacing.sm,
  },
  refreshText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: '600' as const,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: `${Colors.primary}15`,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  mainInfo: {
    flex: 1,
  },
  temperature: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: Colors.textPrimary,
  },
  description: {
    fontSize: 14,
    color: Colors.textPrimary,
    marginTop: 2,
  },
  feelsLike: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  refreshIconButton: {
    padding: Spacing.sm,
  },
  details: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.outline,
  },
  detailItem: {
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  warning: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.md,
    padding: Spacing.sm,
    backgroundColor: `${Colors.danger}15`,
    borderRadius: radius.sm,
  },
  warningText: {
    flex: 1,
    fontSize: 12,
    color: Colors.danger,
    fontWeight: '600' as const,
  },
  delayButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.sm,
    paddingVertical: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: radius.sm,
  },
  delayButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.primary,
  },
});
