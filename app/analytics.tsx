import { ScrollView, StyleSheet, Text, View, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMemo } from 'react';
import { TrendingUp, TrendingDown, Target, AlertCircle } from 'lucide-react-native';
import Header from '@/components/Header';
import Card from '@/components/Card';
import Colors from '@/constants/colors';
import Spacing, { radius } from '@/constants/spacing';
import { useApp } from '@/contexts/AppContext';
import { useLanguage } from '@/contexts/LanguageContext';

const SCREEN_WIDTH = Dimensions.get('window').width;

export default function AnalyticsScreen() {
  const { t } = useLanguage();
  const insets = useSafeAreaInsets();
  const { buildings } = useApp();

  const progressData = useMemo(() => {
    const totalRooms = buildings.reduce((acc, b) => 
      acc + b.floors.reduce((sum, f) => sum + f.rooms.length, 0), 0
    );
    
    const completed = Math.floor(totalRooms * 0.45);
    const inProgress = Math.floor(totalRooms * 0.35);
    const notStarted = totalRooms - completed - inProgress;
    
    return {
      totalRooms,
      completed,
      inProgress,
      notStarted,
      completionRate: Math.round((completed / totalRooms) * 100),
    };
  }, [buildings]);

  const weeklyProgress = useMemo(() => {
    return [
      { day: 'Mon', progress: 42 },
      { day: 'Tue', progress: 45 },
      { day: 'Wed', progress: 48 },
      { day: 'Thu', progress: 51 },
      { day: 'Fri', progress: 53 },
      { day: 'Sat', progress: 55 },
      { day: 'Sun', progress: 56 },
    ];
  }, []);

  const velocity = useMemo(() => {
    const weeklyGain = weeklyProgress[weeklyProgress.length - 1].progress - weeklyProgress[0].progress;
    const remaining = 100 - progressData.completionRate;
    const weeksToComplete = remaining / weeklyGain;
    
    return {
      weeklyGain: weeklyGain.toFixed(1),
      weeksToComplete: Math.ceil(weeksToComplete),
      isOnTrack: weeklyGain >= 2,
    };
  }, [weeklyProgress, progressData]);

  const bottlenecks = useMemo(() => {
    return [
      { name: 'Electrical Installation', delay: 12, status: 'critical' },
      { name: 'Plumbing Works', delay: 7, status: 'warning' },
      { name: 'Painting', delay: 3, status: 'minor' },
    ];
  }, []);

  const maxBarHeight = 100;

  return (
    <View style={styles.container}>
      <Header title={t.analytics.analyticsDashboard} />
      
      <ScrollView 
        style={styles.content} 
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 20 }]}
      >
        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: `${Colors.success}20` }]}>
              <Target size={24} color={Colors.success} />
            </View>
            <Text style={styles.statValue}>{progressData.completionRate}%</Text>
            <Text style={styles.statLabel}>{t.analytics.overallCompletion}</Text>
          </Card>

          <Card style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: `${Colors.primary}20` }]}>
              {velocity.isOnTrack ? (
                <TrendingUp size={24} color={Colors.primary} />
              ) : (
                <TrendingDown size={24} color={Colors.danger} />
              )}
            </View>
            <Text style={styles.statValue}>+{velocity.weeklyGain}%</Text>
            <Text style={styles.statLabel}>{t.analytics.weeklyVelocity}</Text>
          </Card>
        </View>

        <Card style={styles.chartCard}>
          <Text style={styles.chartTitle}>{t.analytics.progressTrend}</Text>
          <Text style={styles.chartSubtitle}>{t.analytics.lastDays}</Text>
          
          <View style={styles.chart}>
            <View style={styles.yAxis}>
              <Text style={styles.yAxisLabel}>100%</Text>
              <Text style={styles.yAxisLabel}>50%</Text>
              <Text style={styles.yAxisLabel}>0%</Text>
            </View>
            
            <View style={styles.chartBars}>
              {weeklyProgress.map((item, index) => {
                const barHeight = (item.progress / 100) * maxBarHeight;
                return (
                  <View key={index} style={styles.barContainer}>
                    <View style={styles.barWrapper}>
                      <View 
                        style={[
                          styles.bar, 
                          { 
                            height: barHeight,
                            backgroundColor: index === weeklyProgress.length - 1 
                              ? Colors.primary 
                              : Colors.info
                          }
                        ]} 
                      />
                    </View>
                    <Text style={styles.xAxisLabel}>{item.day}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        </Card>

        <Card style={styles.predictionCard}>
          <Text style={styles.predictionTitle}>{t.analytics.completionForecast}</Text>
          <View style={styles.predictionContent}>
            <View style={styles.predictionValue}>
              <Text style={styles.predictionNumber}>{velocity.weeksToComplete}</Text>
              <Text style={styles.predictionUnit}>{t.analytics.weeks}</Text>
            </View>
            <Text style={styles.predictionDescription}>
              {t.analytics.atCurrentVelocity} (+{velocity.weeklyGain}% per week), project completion estimated in {velocity.weeksToComplete} {t.analytics.weeks}
            </Text>
          </View>
        </Card>

        <View style={styles.roomsBreakdown}>
          <Text style={styles.sectionTitle}>{t.analytics.roomsStatus}</Text>
          <Card style={styles.breakdownCard}>
            <View style={styles.breakdownRow}>
              <View style={[styles.statusDot, { backgroundColor: Colors.success }]} />
              <Text style={styles.breakdownLabel}>{t.common.completed}</Text>
              <Text style={styles.breakdownValue}>{progressData.completed}</Text>
            </View>
            <View style={styles.breakdownRow}>
              <View style={[styles.statusDot, { backgroundColor: Colors.warning }]} />
              <Text style={styles.breakdownLabel}>{t.common.inProgress}</Text>
              <Text style={styles.breakdownValue}>{progressData.inProgress}</Text>
            </View>
            <View style={styles.breakdownRow}>
              <View style={[styles.statusDot, { backgroundColor: Colors.muted }]} />
              <Text style={styles.breakdownLabel}>{t.analytics.notStarted}</Text>
              <Text style={styles.breakdownValue}>{progressData.notStarted}</Text>
            </View>
          </Card>
        </View>

        <View style={styles.bottlenecksSection}>
          <Text style={styles.sectionTitle}>{t.analytics.bottlenecks}</Text>
          {bottlenecks.map((item, index) => (
            <Card key={index} style={styles.bottleneckCard}>
              <View style={styles.bottleneckHeader}>
                <AlertCircle 
                  size={20} 
                  color={
                    item.status === 'critical' ? Colors.danger :
                    item.status === 'warning' ? Colors.warning :
                    Colors.info
                  } 
                />
                <Text style={styles.bottleneckName}>{item.name}</Text>
              </View>
              <Text style={styles.bottleneckDelay}>{item.delay} {t.analytics.daysBehindSchedule}</Text>
            </Card>
          ))}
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
  scrollContent: {
    padding: Spacing.lg,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: Spacing.lg,
  },
  statIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  chartCard: {
    marginBottom: Spacing.lg,
    padding: Spacing.lg,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  chartSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
  },
  chart: {
    flexDirection: 'row',
    height: 140,
  },
  yAxis: {
    width: 40,
    justifyContent: 'space-between',
    paddingRight: Spacing.sm,
  },
  yAxisLabel: {
    fontSize: 10,
    color: Colors.textSecondary,
    textAlign: 'right',
  },
  chartBars: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingBottom: 20,
  },
  barContainer: {
    flex: 1,
    alignItems: 'center',
  },
  barWrapper: {
    flex: 1,
    width: '80%',
    justifyContent: 'flex-end',
  },
  bar: {
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    width: '100%',
  },
  xAxisLabel: {
    fontSize: 10,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  predictionCard: {
    marginBottom: Spacing.lg,
    padding: Spacing.lg,
    backgroundColor: `${Colors.primary}10`,
  },
  predictionTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  predictionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
  },
  predictionValue: {
    alignItems: 'center',
  },
  predictionNumber: {
    fontSize: 36,
    fontWeight: 'bold' as const,
    color: Colors.primary,
  },
  predictionUnit: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  predictionDescription: {
    flex: 1,
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  roomsBreakdown: {
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  breakdownCard: {
    gap: Spacing.md,
  },
  breakdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  breakdownLabel: {
    flex: 1,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  breakdownValue: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  bottlenecksSection: {
    marginBottom: Spacing.lg,
  },
  bottleneckCard: {
    marginBottom: Spacing.md,
    padding: Spacing.lg,
  },
  bottleneckHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  bottleneckName: {
    fontSize: 16,
    fontWeight: '500' as const,
    color: Colors.textPrimary,
  },
  bottleneckDelay: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginLeft: 28,
  },
});
