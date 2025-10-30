import { ScrollView, StyleSheet, Text, View, Modal, Pressable, Alert, ActivityIndicator } from 'react-native';
import { Stack } from 'expo-router';
import { Calendar, TrendingUp, AlertCircle, X, AlertTriangle, CheckCircle, Info } from 'lucide-react-native';
import Card from '@/components/Card';
import Button from '@/components/Button';
import Colors from '@/constants/colors';
import Spacing from '@/constants/spacing';
import { useLanguage } from '@/contexts/LanguageContext';
import { useApp } from '@/contexts/AppContext';
import { analyzeScheduleProgress, AnalysisResult, ScheduleTask, ProgressData } from '@/services/aiAnalysis';
import { useState } from 'react';

export default function ScheduleScreen() {
  const { t } = useLanguage();
  const { buildings } = useApp();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [showAnalysisModal, setShowAnalysisModal] = useState(false);
  
  const mockTasks = [
    {
      id: '1',
      name: 'Foundation Work',
      startDate: '2025-09-01',
      endDate: '2025-09-30',
      progress: 100,
      status: 'completed' as const,
    },
    {
      id: '2',
      name: 'Structural Framework',
      startDate: '2025-10-01',
      endDate: '2025-10-31',
      progress: 75,
      status: 'in_progress' as const,
    },
    {
      id: '3',
      name: 'MEP Rough-in',
      startDate: '2025-10-15',
      endDate: '2025-11-15',
      progress: 30,
      status: 'in_progress' as const,
    },
    {
      id: '4',
      name: 'Interior Finishes',
      startDate: '2025-11-01',
      endDate: '2025-12-15',
      progress: 0,
      status: 'pending' as const,
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return Colors.success;
      case 'in_progress':
        return Colors.warning;
      case 'pending':
        return Colors.textSecondary;
      default:
        return Colors.textSecondary;
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 70) return Colors.success;
    if (progress >= 40) return Colors.warning;
    return Colors.danger;
  };

  const handleAnalyzeWithAI = async () => {
    setIsAnalyzing(true);
    try {
      console.log('Starting AI analysis...');
      
      const scheduleTasks: ScheduleTask[] = mockTasks.map(task => ({
        id: task.id,
        title: task.name,
        startDate: task.startDate,
        endDate: task.endDate,
        progress: task.progress,
        status: task.status,
      }));

      const progressData: ProgressData[] = buildings.flatMap(building => 
        building.floors.flatMap(floor => 
          floor.rooms.map(room => ({
            buildingName: building.name,
            floorName: floor.name,
            roomName: room.name,
            trades: room.trades.map(trade => ({
              name: trade.tradeName,
              progress: trade.progress,
              isNA: trade.isNA,
            })),
            totalProgress: room.progress,
          }))
        )
      );

      const result = await analyzeScheduleProgress(scheduleTasks, progressData);
      setAnalysisResult(result);
      setShowAnalysisModal(true);
      
      console.log('AI analysis completed');
    } catch (error) {
      console.error('AI analysis error:', error);
      Alert.alert('Analysis Error', 'Failed to analyze schedule. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleUpdateFromProgress = async () => {
    setIsUpdating(true);
    try {
      console.log('Updating schedule from progress...');
      
      const progressData = buildings.flatMap(building => 
        building.floors.flatMap(floor => 
          floor.rooms.map(room => ({
            buildingName: building.name,
            floorName: floor.name,
            roomName: room.name,
            progress: room.progress,
          }))
        )
      );

      const avgProgress = progressData.reduce((sum, p) => sum + p.progress, 0) / progressData.length;
      
      console.log(`Average progress across ${progressData.length} rooms: ${avgProgress.toFixed(1)}%`);
      
      Alert.alert(
        'Progress Updated',
        `Schedule has been updated based on current progress data.\n\nTotal locations: ${progressData.length}\nAverage progress: ${avgProgress.toFixed(1)}%`,
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('Update from progress error:', error);
      Alert.alert('Update Error', 'Failed to update schedule. Please try again.');
    } finally {
      setIsUpdating(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical':
        return Colors.danger;
      case 'high':
        return Colors.warning;
      case 'medium':
        return Colors.info;
      case 'low':
        return Colors.textSecondary;
      default:
        return Colors.textSecondary;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'risk':
        return AlertTriangle;
      case 'opportunity':
        return TrendingUp;
      case 'recommendation':
        return CheckCircle;
      case 'observation':
        return Info;
      default:
        return Info;
    }
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: t.navigation.schedule, headerShown: true }} />
      
      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>{t.schedule.projectSchedule}</Text>
          <Text style={styles.subtitle}>{t.schedule.timelineView}</Text>
        </View>

        <View style={styles.actions}>
          <View style={styles.actionButton}>
            <Button
              title={t.schedule.analyzeWithAI}
              onPress={handleAnalyzeWithAI}
              fullWidth
              disabled={isAnalyzing}
              testID="analyze-ai-button"
            />
          </View>
          <View style={styles.actionButton}>
            <Button
              title={t.schedule.updateFromProgress}
              onPress={handleUpdateFromProgress}
              variant="secondary"
              fullWidth
              disabled={isUpdating}
              testID="update-progress-button"
            />
          </View>
        </View>

        {(isAnalyzing || isUpdating) && (
          <Card style={styles.loadingCard}>
            <ActivityIndicator size="small" color={Colors.primary} />
            <Text style={styles.loadingText}>
              {isAnalyzing ? 'Analyzing schedule with AI...' : 'Updating from progress data...'}
            </Text>
          </Card>
        )}

        <Card style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <View style={styles.summaryItem}>
              <Calendar size={20} color={Colors.primary} />
              <View>
                <Text style={styles.summaryValue}>4</Text>
                <Text style={styles.summaryLabel}>{t.schedule.totalTasks}</Text>
              </View>
            </View>
            <View style={styles.summaryItem}>
              <TrendingUp size={20} color={Colors.success} />
              <View>
                <Text style={styles.summaryValue}>51%</Text>
                <Text style={styles.summaryLabel}>{t.schedule.overallProgress}</Text>
              </View>
            </View>
            <View style={styles.summaryItem}>
              <AlertCircle size={20} color={Colors.warning} />
              <View>
                <Text style={styles.summaryValue}>2</Text>
                <Text style={styles.summaryLabel}>{t.common.inProgress}</Text>
              </View>
            </View>
          </View>
        </Card>

        <View style={styles.tasksList}>
          <Text style={styles.sectionTitle}>{t.schedule.taskBreakdown}</Text>
          {mockTasks.map((task) => (
            <Card key={task.id} style={styles.taskCard} testID={`task-${task.id}`}>
              <View style={styles.taskHeader}>
                <Text style={styles.taskName}>{task.name}</Text>
                <View style={[styles.statusBadge, { backgroundColor: `${getStatusColor(task.status)}20` }]}>
                  <Text style={[styles.statusText, { color: getStatusColor(task.status) }]}>
                    {task.status.replace('_', ' ')}
                  </Text>
                </View>
              </View>
              
              <View style={styles.taskDates}>
                <Text style={styles.dateText}>{task.startDate}</Text>
                <Text style={styles.dateText}>→</Text>
                <Text style={styles.dateText}>{task.endDate}</Text>
              </View>
              
              <View style={styles.progressContainer}>
                <View style={styles.progressBar}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${task.progress}%`,
                        backgroundColor: getProgressColor(task.progress),
                      },
                    ]}
                  />
                </View>
                <Text style={styles.progressText}>{task.progress}%</Text>
              </View>
            </Card>
          ))}
        </View>

        <Card style={styles.aiCard}>
          <Text style={styles.aiTitle}>{t.schedule.aiScheduleAnalysis}</Text>
          <Text style={styles.aiDescription}>
            {t.schedule.aiDescription}
          </Text>
        </Card>
      </ScrollView>

      <Modal
        visible={showAnalysisModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowAnalysisModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>AI Analysis Results</Text>
              <Pressable onPress={() => setShowAnalysisModal(false)} testID="close-modal">
                <X size={24} color={Colors.textPrimary} />
              </Pressable>
            </View>

            <ScrollView style={styles.modalBody} contentContainerStyle={styles.modalScrollContent}>
              {analysisResult && (
                <View style={styles.analysisContainer}>
                  <Card style={styles.summarySection}>
                    <Text style={styles.summaryTitle}>Summary</Text>
                    <Text style={styles.summaryText}>{analysisResult.summary}</Text>
                    
                    <View style={styles.scoreContainer}>
                      <Text style={styles.scoreLabel}>Overall Score</Text>
                      <View style={styles.scoreBar}>
                        <View
                          style={[
                            styles.scoreFill,
                            {
                              width: `${analysisResult.overallScore}%`,
                              backgroundColor: getProgressColor(analysisResult.overallScore),
                            },
                          ]}
                        />
                      </View>
                      <Text style={styles.scoreValue}>{analysisResult.overallScore}%</Text>
                    </View>

                    {analysisResult.projectedCompletion && (
                      <View style={styles.projectionContainer}>
                        <Calendar size={16} color={Colors.info} />
                        <Text style={styles.projectionText}>
                          Projected Completion: {analysisResult.projectedCompletion}
                        </Text>
                      </View>
                    )}
                  </Card>

                  <View style={styles.insightsSection}>
                    <Text style={styles.sectionTitle}>Insights</Text>
                    {analysisResult.insights.map((insight, index) => {
                      const IconComponent = getCategoryIcon(insight.category);
                      return (
                        <Card key={index} style={styles.insightCard}>
                          <View style={styles.insightHeader}>
                            <View style={styles.insightTitleRow}>
                              <IconComponent 
                                size={18} 
                                color={getPriorityColor(insight.priority)} 
                              />
                              <Text style={styles.insightTitle}>{insight.title}</Text>
                            </View>
                            <View 
                              style={[
                                styles.priorityBadge, 
                                { backgroundColor: `${getPriorityColor(insight.priority)}20` }
                              ]}
                            >
                              <Text 
                                style={[
                                  styles.priorityText, 
                                  { color: getPriorityColor(insight.priority) }
                                ]}
                              >
                                {insight.priority}
                              </Text>
                            </View>
                          </View>
                          <Text style={styles.insightDescription}>{insight.description}</Text>
                          {insight.affectedAreas && insight.affectedAreas.length > 0 && (
                            <View style={styles.affectedAreas}>
                              <Text style={styles.affectedAreasLabel}>Affected areas:</Text>
                              <Text style={styles.affectedAreasText}>
                                {insight.affectedAreas.join(', ')}
                              </Text>
                            </View>
                          )}
                        </Card>
                      );
                    })}
                  </View>
                </View>
              )}
            </ScrollView>

            <View style={styles.modalFooter}>
              <Button
                title="Close"
                onPress={() => setShowAnalysisModal(false)}
                variant="secondary"
                fullWidth
              />
            </View>
          </View>
        </View>
      </Modal>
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
  header: {
    marginBottom: Spacing.lg,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  actionButton: {
    flex: 1,
  },
  summaryCard: {
    marginBottom: Spacing.xl,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  summaryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: 'bold' as const,
    color: Colors.textPrimary,
  },
  summaryLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  tasksList: {
    gap: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  taskCard: {
    gap: Spacing.md,
  },
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  taskName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  statusBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600' as const,
    textTransform: 'capitalize' as const,
  },
  taskDates: {
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'center',
  },
  dateText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: Colors.muted,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    width: 40,
    textAlign: 'right',
  },
  aiCard: {
    backgroundColor: `${Colors.info}10`,
    borderColor: Colors.info,
    borderWidth: 1,
  },
  aiTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  aiDescription: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  loadingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  loadingText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold' as const,
    color: Colors.textPrimary,
  },
  modalBody: {
    flex: 1,
  },
  modalScrollContent: {
    padding: Spacing.lg,
  },
  modalFooter: {
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.outline,
  },
  analysisContainer: {
    gap: Spacing.lg,
  },
  summarySection: {
    gap: Spacing.md,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  summaryText: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  scoreContainer: {
    gap: Spacing.xs,
  },
  scoreLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '600' as const,
  },
  scoreBar: {
    height: 12,
    backgroundColor: Colors.muted,
    borderRadius: 6,
    overflow: 'hidden',
  },
  scoreFill: {
    height: '100%',
    borderRadius: 6,
  },
  scoreValue: {
    fontSize: 16,
    fontWeight: 'bold' as const,
    color: Colors.textPrimary,
    textAlign: 'right',
  },
  projectionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.outline,
  },
  projectionText: {
    fontSize: 14,
    color: Colors.info,
    fontWeight: '500' as const,
  },
  insightsSection: {
    gap: Spacing.md,
  },
  insightCard: {
    gap: Spacing.sm,
  },
  insightHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  insightTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
  },
  insightTitle: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    flex: 1,
  },
  priorityBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: 8,
  },
  priorityText: {
    fontSize: 11,
    fontWeight: '600' as const,
    textTransform: 'capitalize' as const,
  },
  insightDescription: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  affectedAreas: {
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.outline,
    gap: 4,
  },
  affectedAreasLabel: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: Colors.textSecondary,
  },
  affectedAreasText: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
});
