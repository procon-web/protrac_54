import { View, Text, StyleSheet, ScrollView, Pressable, Dimensions } from 'react-native';
import { Cloud, CloudRain, Wind, Thermometer, CloudDrizzle, Sun, CloudSnow } from 'lucide-react-native';
import { useMemo } from 'react';
import Colors from '@/constants/colors';
import Spacing, { radius } from '@/constants/spacing';
import { WeatherData, WeatherDelay } from '@/types';

type WeatherGraphProps = {
  weatherHistory: { date: string; weather: WeatherData }[];
  weatherDelays: WeatherDelay[];
  startDate?: string;
  endDate?: string;
  onDelayPress?: (delay: WeatherDelay) => void;
};

const SCREEN_WIDTH = Dimensions.get('window').width;
const GRAPH_HEIGHT = 250;
const GRAPH_PADDING = 40;
const GRAPH_WIDTH = SCREEN_WIDTH - Spacing.lg * 2;

export default function WeatherGraph({
  weatherHistory,
  weatherDelays,
  startDate,
  endDate,
  onDelayPress,
}: WeatherGraphProps) {
  const filteredHistory = useMemo(() => {
    let history = [...weatherHistory];
    
    if (startDate) {
      history = history.filter(h => h.date >= startDate);
    }
    
    if (endDate) {
      history = history.filter(h => h.date <= endDate);
    }
    
    return history.sort((a, b) => a.date.localeCompare(b.date));
  }, [weatherHistory, startDate, endDate]);

  const delaysMap = useMemo(() => {
    const map = new Map<string, WeatherDelay[]>();
    
    weatherDelays.forEach(delay => {
      const delays = map.get(delay.date) || [];
      delays.push(delay);
      map.set(delay.date, delays);
    });
    
    return map;
  }, [weatherDelays]);

  const { minTemp, maxTemp, tempRange } = useMemo(() => {
    if (filteredHistory.length === 0) {
      return { minTemp: 0, maxTemp: 40, tempRange: 40 };
    }
    
    const temps = filteredHistory.map(h => h.weather.temperature);
    const min = Math.floor(Math.min(...temps) - 5);
    const max = Math.ceil(Math.max(...temps) + 5);
    
    return { minTemp: min, maxTemp: max, tempRange: max - min };
  }, [filteredHistory]);

  const getWeatherIcon = (condition: string, size: number = 16) => {
    const color = Colors.textSecondary;
    
    switch (condition.toLowerCase()) {
      case 'clear':
        return <Sun size={size} color={color} />;
      case 'clouds':
        return <Cloud size={size} color={color} />;
      case 'rain':
        return <CloudRain size={size} color={color} />;
      case 'drizzle':
        return <CloudDrizzle size={size} color={color} />;
      case 'snow':
        return <CloudSnow size={size} color={color} />;
      case 'thunderstorm':
        return <CloudRain size={size} color={color} />;
      default:
        return <Cloud size={size} color={color} />;
    }
  };

  const getTemperatureColor = (temp: number): string => {
    if (temp >= 35) return '#FF6B6B';
    if (temp >= 30) return '#FFA07A';
    if (temp >= 25) return '#FFD93D';
    if (temp >= 20) return '#6BCF7F';
    if (temp >= 15) return '#4ECDC4';
    if (temp >= 10) return '#45B7D1';
    return '#5C7CFA';
  };

  const getYPosition = (temp: number): number => {
    const normalized = (temp - minTemp) / tempRange;
    return GRAPH_HEIGHT - GRAPH_PADDING - (normalized * (GRAPH_HEIGHT - GRAPH_PADDING * 2));
  };

  const formatDate = (dateStr: string): string => {
    const date = new Date(dateStr);
    return `${date.getMonth() + 1}/${date.getDate()}`;
  };

  const getDelayColor = (reason: WeatherDelay['reason']): string => {
    switch (reason) {
      case 'rain':
        return '#3B82F6';
      case 'storm':
        return '#EF4444';
      case 'wind':
        return '#F59E0B';
      case 'temperature':
        return '#8B5CF6';
      default:
        return Colors.textSecondary;
    }
  };

  if (filteredHistory.length === 0) {
    return (
      <View style={styles.emptyState}>
        <Cloud size={48} color={Colors.textSecondary} />
        <Text style={styles.emptyText}>No weather data available</Text>
        <Text style={styles.emptySubtext}>Weather history will appear here once data is logged</Text>
      </View>
    );
  }

  const columnWidth = (GRAPH_WIDTH - GRAPH_PADDING * 2) / filteredHistory.length;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Thermometer size={20} color={Colors.textPrimary} />
          <Text style={styles.title}>Weather History &amp; Delays</Text>
        </View>
        <Text style={styles.subtitle}>Temperature trend and inclement weather delays</Text>
      </View>

      <View style={styles.legendContainer}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: Colors.primary }]} />
          <Text style={styles.legendText}>Temperature</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: Colors.danger }]} />
          <Text style={styles.legendText}>Inclement Weather</Text>
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.graphScroll}>
        <View style={styles.graphContainer}>
          <View style={styles.yAxis}>
            {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => {
              const temp = maxTemp - (ratio * tempRange);
              return (
                <View key={index} style={[styles.yLabel, { top: ratio * (GRAPH_HEIGHT - GRAPH_PADDING * 2) + GRAPH_PADDING - 8 }]}>
                  <Text style={styles.yLabelText}>{Math.round(temp)}°</Text>
                </View>
              );
            })}
          </View>

          <View style={[styles.graph, { width: Math.max(GRAPH_WIDTH, filteredHistory.length * 60) }]}>
            <View style={styles.gridLines}>
              {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => (
                <View
                  key={index}
                  style={[
                    styles.gridLine,
                    { top: ratio * (GRAPH_HEIGHT - GRAPH_PADDING * 2) + GRAPH_PADDING },
                  ]}
                />
              ))}
            </View>

            {filteredHistory.map((item, index) => {
              const x = GRAPH_PADDING + (index * columnWidth) + columnWidth / 2;
              const y = getYPosition(item.weather.temperature);
              const hasDelay = delaysMap.has(item.date);

              return (
                <View key={index} style={styles.dataColumn}>
                  {hasDelay && (
                    <View style={[styles.delayIndicator, { left: x - 10, height: GRAPH_HEIGHT - GRAPH_PADDING }]}>
                      <View style={[styles.delayBar, { backgroundColor: Colors.danger + '20' }]} />
                      <View style={styles.delayIconContainer}>
                        <CloudRain size={16} color={Colors.danger} />
                      </View>
                    </View>
                  )}

                  <View style={[styles.dataPoint, { left: x - 6, top: y - 6 }]}>
                    <View style={[styles.dot, { backgroundColor: getTemperatureColor(item.weather.temperature) }]} />
                  </View>

                  {index > 0 && (
                    <View
                      style={[
                        styles.line,
                        {
                          left: GRAPH_PADDING + ((index - 1) * columnWidth) + columnWidth / 2,
                          top: getYPosition(filteredHistory[index - 1].weather.temperature),
                          width: columnWidth,
                          transform: [
                            {
                              rotate: `${Math.atan2(
                                y - getYPosition(filteredHistory[index - 1].weather.temperature),
                                columnWidth
                              )}rad`,
                            },
                          ],
                        },
                      ]}
                    />
                  )}

                  <View style={[styles.xLabel, { left: x - 30, top: GRAPH_HEIGHT - GRAPH_PADDING + 5 }]}>
                    <Text style={styles.xLabelText}>{formatDate(item.date)}</Text>
                    <View style={styles.weatherIconContainer}>
                      {getWeatherIcon(item.weather.mainCondition, 14)}
                    </View>
                    <Text style={styles.tempText}>{item.weather.temperature}°</Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>

      {weatherDelays.length > 0 && (
        <View style={styles.delaysSection}>
          <Text style={styles.delaysTitle}>Inclement Weather Delays</Text>
          <View style={styles.delaysList}>
            {weatherDelays
              .sort((a, b) => b.date.localeCompare(a.date))
              .map(delay => (
                <Pressable
                  key={delay.id}
                  style={styles.delayCard}
                  onPress={() => onDelayPress?.(delay)}
                >
                  <View style={styles.delayHeader}>
                    <View style={[styles.delayBadge, { backgroundColor: getDelayColor(delay.reason) + '20' }]}>
                      <Wind size={16} color={getDelayColor(delay.reason)} />
                    </View>
                    <View style={styles.delayInfo}>
                      <Text style={styles.delayDate}>{new Date(delay.date).toLocaleDateString()}</Text>
                      <Text style={styles.delayReason}>{delay.reason.replace('_', ' ').toUpperCase()}</Text>
                    </View>
                    <View style={styles.delayHours}>
                      <Text style={styles.delayHoursText}>{delay.delayHours}h</Text>
                      <Text style={styles.delayLabel}>delay</Text>
                    </View>
                  </View>
                  <Text style={styles.delayDescription} numberOfLines={2}>
                    {delay.description}
                  </Text>
                  {delay.affectedActivities.length > 0 && (
                    <View style={styles.affectedActivities}>
                      <Text style={styles.affectedLabel}>Affected: </Text>
                      <Text style={styles.affectedText} numberOfLines={1}>
                        {delay.affectedActivities.join(', ')}
                      </Text>
                    </View>
                  )}
                </Pressable>
              ))}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.xl,
  },
  header: {
    marginBottom: Spacing.md,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  title: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  subtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  legendContainer: {
    flexDirection: 'row',
    gap: Spacing.lg,
    marginBottom: Spacing.md,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendText: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  graphScroll: {
    marginHorizontal: -Spacing.lg,
  },
  graphContainer: {
    paddingHorizontal: Spacing.lg,
    flexDirection: 'row',
  },
  yAxis: {
    width: GRAPH_PADDING,
    height: GRAPH_HEIGHT,
    position: 'relative',
  },
  yLabel: {
    position: 'absolute',
    left: 0,
    width: GRAPH_PADDING - 5,
    alignItems: 'flex-end',
  },
  yLabelText: {
    fontSize: 10,
    color: Colors.textSecondary,
  },
  graph: {
    height: GRAPH_HEIGHT,
    position: 'relative',
  },
  gridLines: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  gridLine: {
    position: 'absolute',
    left: GRAPH_PADDING,
    right: 0,
    height: 1,
    backgroundColor: Colors.outline,
  },
  dataColumn: {
    position: 'absolute',
  },
  delayIndicator: {
    position: 'absolute',
    top: GRAPH_PADDING,
    width: 20,
    alignItems: 'center',
  },
  delayBar: {
    width: 20,
    flex: 1,
    borderRadius: 4,
  },
  delayIconContainer: {
    position: 'absolute',
    top: 5,
  },
  dataPoint: {
    position: 'absolute',
    width: 12,
    height: 12,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: Colors.surface,
  },
  line: {
    position: 'absolute',
    height: 2,
    backgroundColor: Colors.primary,
    transformOrigin: 'left',
  },
  xLabel: {
    position: 'absolute',
    width: 60,
    alignItems: 'center',
    gap: 2,
  },
  xLabelText: {
    fontSize: 10,
    color: Colors.textSecondary,
  },
  weatherIconContainer: {
    marginVertical: 2,
  },
  tempText: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  delaysSection: {
    marginTop: Spacing.xl,
  },
  delaysTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  delaysList: {
    gap: Spacing.md,
  },
  delayCard: {
    backgroundColor: Colors.surface,
    borderRadius: radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.outline,
  },
  delayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.sm,
    gap: Spacing.md,
  },
  delayBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  delayInfo: {
    flex: 1,
  },
  delayDate: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  delayReason: {
    fontSize: 12,
    color: Colors.textSecondary,
    textTransform: 'capitalize' as const,
  },
  delayHours: {
    alignItems: 'flex-end',
  },
  delayHoursText: {
    fontSize: 20,
    fontWeight: 'bold' as const,
    color: Colors.danger,
  },
  delayLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  delayDescription: {
    fontSize: 13,
    color: Colors.textPrimary,
    lineHeight: 18,
    marginBottom: Spacing.xs,
  },
  affectedActivities: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  affectedLabel: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: Colors.textSecondary,
  },
  affectedText: {
    fontSize: 12,
    color: Colors.textPrimary,
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    padding: Spacing.xl,
    backgroundColor: Colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: Colors.outline,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginTop: Spacing.md,
  },
  emptySubtext: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
});
