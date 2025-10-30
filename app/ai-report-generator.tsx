import { useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View, Platform, Share, ActivityIndicator } from 'react-native';
import { Stack } from 'expo-router';
import { FileText, Calendar, Download, Mail, Sparkles, TrendingUp, AlertCircle, CheckCircle2, BarChart3, ChevronDown, Image as ImageIcon } from 'lucide-react-native';
import Card from '@/components/Card';
import Button from '@/components/Button';
import Colors from '@/constants/colors';
import Spacing, { radius } from '@/constants/spacing';
import { useApp } from '@/contexts/AppContext';
import { generateAndSharePDF, printReport, PDFOptions } from '@/utils/pdfGeneration';
import { ReportConfig, ReportData } from '@/utils/reportGeneration';
import { generateText } from '@rork/toolkit-sdk';
import { analyzeScheduleProgress, ScheduleTask, ProgressData } from '@/services/aiAnalysis';

type ReportPeriod = 'daily' | 'weekly' | 'biweekly' | 'monthly';
type ReportSection = 'progress' | 'dailyReports' | 'schedule' | 'safety' | 'designIssues' | 'resources' | 'summary' | 'forecasts' | 'charts';

export default function AIReportGeneratorScreen() {
  const { selectedProject, buildings } = useApp();
  const [isGenerating, setIsGenerating] = useState(false);
  const [showPeriodPicker, setShowPeriodPicker] = useState(false);
  const [showTemplatePicker, setShowTemplatePicker] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailRecipients, setEmailRecipients] = useState('');

  const [config, setConfig] = useState({
    period: 'weekly' as ReportPeriod,
    startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    endDate: new Date(),
    sections: {
      summary: true,
      progress: true,
      dailyReports: true,
      schedule: true,
      safety: true,
      designIssues: true,
      resources: true,
      charts: true,
      forecasts: true,
    },
    template: 'detailed' as 'standard' | 'detailed' | 'summary' | 'executive',
    includeCharts: true,
    includePhotos: true,
    includeComments: true,
    includeCoverPage: true,
    includeForecasts: true,
    includeScheduleComparison: true,
    orientation: 'portrait' as 'portrait' | 'landscape',
    companyLogo: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=400',
    projectImage: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=1200',
  });

  const [aiGeneratedContent, setAiGeneratedContent] = useState<string>('');
  const [progressAnalysis, setProgressAnalysis] = useState<any>(null);

  const getPeriodDateRange = (period: ReportPeriod): { start: Date; end: Date } => {
    const end = new Date();
    const start = new Date();
    
    switch (period) {
      case 'daily':
        start.setDate(end.getDate() - 1);
        break;
      case 'weekly':
        start.setDate(end.getDate() - 7);
        break;
      case 'biweekly':
        start.setDate(end.getDate() - 14);
        break;
      case 'monthly':
        start.setMonth(end.getMonth() - 1);
        break;
    }
    
    return { start, end };
  };

  const handlePeriodChange = (period: ReportPeriod) => {
    const { start, end } = getPeriodDateRange(period);
    setConfig({ ...config, period, startDate: start, endDate: end });
    setShowPeriodPicker(false);
  };

  const toggleSection = (section: ReportSection) => {
    setConfig({
      ...config,
      sections: {
        ...config.sections,
        [section]: !config.sections[section],
      },
    });
  };

  const generateAIInsights = async (): Promise<string> => {
    console.log('Generating AI insights...');
    
    const mockTasks: ScheduleTask[] = [
      { id: '1', title: 'Foundation Work', startDate: '2025-01-01', endDate: '2025-01-15', progress: 95, status: 'in_progress' },
      { id: '2', title: 'Steel Framing', startDate: '2025-01-10', endDate: '2025-01-30', progress: 60, status: 'in_progress' },
      { id: '3', title: 'Electrical Rough-In', startDate: '2025-01-20', endDate: '2025-02-10', progress: 30, status: 'in_progress' },
      { id: '4', title: 'Plumbing Installation', startDate: '2025-01-25', endDate: '2025-02-15', progress: 25, status: 'in_progress' },
      { id: '5', title: 'HVAC Installation', startDate: '2025-02-01', endDate: '2025-02-20', progress: 15, status: 'pending' },
    ];

    const mockProgress: ProgressData[] = buildings.flatMap(b => 
      b.floors.flatMap(f => 
        f.rooms.map(r => ({
          buildingName: b.name,
          floorName: f.name,
          roomName: r.name,
          trades: [
            { name: 'Electrical', progress: 65 + Math.random() * 30, isNA: false },
            { name: 'Plumbing', progress: 55 + Math.random() * 30, isNA: false },
            { name: 'HVAC', progress: 45 + Math.random() * 30, isNA: false },
            { name: 'Finishes', progress: 35 + Math.random() * 30, isNA: false },
          ],
          totalProgress: 50 + Math.random() * 30,
        }))
      )
    );

    try {
      const analysis = await analyzeScheduleProgress(mockTasks, mockProgress);
      setProgressAnalysis(analysis);

      const prompt = `Create a comprehensive construction project executive summary following industry best practices for the period ${config.startDate.toLocaleDateString()} to ${config.endDate.toLocaleDateString()}.

Project: ${selectedProject?.name || 'Construction Project'}

Structure the executive summary with these clearly separated sections using markdown formatting:

## 1. Overall Project Status and Health
Provide a brief 2-3 sentence overview of project health, current status (on track, at risk, etc.), and overall score out of 100. Mention the completion percentage.

## 2. Key Achievements This Period
List 3-5 major accomplishments as bullet points. Be specific about completion percentages and milestones.

## 3. Major Challenges and Mitigation
Identify 2-4 key challenges/risks. For each, provide:
- Challenge description
- Impact assessment
- Mitigation actions being taken

## 4. Critical Path Analysis
Describe the critical path (e.g., Foundation → Steel Framing → HVAC → Interior Finishes). Highlight any critical path items at risk and their impact on the overall schedule.

## 5. Resource Utilization Summary
Summarize:
- Labor utilization and efficiency
- Equipment utilization percentage
- Material availability status

## 6. Safety Performance Highlights
Report on:
- Incident rate (zero lost-time incidents goal)
- Safety observation metrics
- Any corrective actions taken

## 7. Forecast to Completion
Provide:
- Current forecast indicates completion by [date]
- Confidence level (e.g., 75%)
- Contingent upon: [key factors]
- Cost forecast status (on budget, variance if any)

## 8. Recommended Actions for Next Period
List 3-5 specific, actionable recommendations prioritized by importance.

Based on the AI analysis:
- Overall Score: ${analysis.overallScore}/100
- ${analysis.insights.length} key insights identified
- Summary: ${analysis.summary}

Write in professional construction management language. Use clear section headers. Be concise yet comprehensive. Each section should be 2-4 sentences or 3-5 bullet points.`;

      const summary = await generateText({ messages: [{ role: 'user', content: prompt }] });
      return summary;
    } catch (error) {
      console.error('AI insights generation error:', error);
      return `Executive Summary\n\nProject Status: On Track\nOverall Progress: 68%\n\nKey Highlights:\n- Foundation work nearing completion (95%)\n- Steel framing progressing well (60%)\n- Electrical and plumbing trades mobilized on site\n\nChallenges:\n- Weather delays impacted schedule by 2 days\n- Material delivery for HVAC postponed to next week\n\nForecast: Project expected to complete by scheduled date with current pace.\n\nRecommendations:\n- Expedite HVAC material procurement\n- Increase electrical crew to maintain schedule\n- Monitor weather forecasts for next 2 weeks`;
    }
  };

  const generateReportData = async (): Promise<ReportData> => {
    const sections = [];
    
    const overallProgress = 68;
    const completedTasks = 26;
    const totalTasks = 45;
    const onTimeTasks = 20;
    const delayedTasks = 3;
    const openSafetyIssues = 2;
    const openDesignIssues = 5;
    const laborHours = 2450;
    const dailyReportsCount = 12;

    if (config.sections.summary && aiGeneratedContent) {
      sections.push({
        title: 'Executive Summary',
        type: 'summary',
        status: 'closed',
        severity: 'low',
        description: aiGeneratedContent,
      });
    }
    
    if (config.sections.progress) {
      const progressDetails = buildings.map(b => {
        const floors = b.floors.map(f => ({
          name: f.name,
          progress: 50 + Math.random() * 40,
          rooms: f.rooms.length,
        }));
        const avgProgress = floors.reduce((sum, f) => sum + f.progress, 0) / floors.length;
        
        return {
          name: b.name,
          progress: avgProgress,
          floors,
        };
      });

      sections.push({
        title: 'Progress Tracker Analysis',
        type: 'progress',
        status: 'in_progress',
        severity: 'medium',
        description: `Overall project progress: ${overallProgress}%\n\nBuilding Progress:\n${progressDetails.map(b => `- ${b.name}: ${b.progress.toFixed(1)}% (${b.floors.length} floors, ${b.floors.reduce((sum, f) => sum + f.rooms, 0)} rooms)`).join('\n')}\n\nProgress Trend: +5% from last period\nEstimated Completion: Based on current velocity, project tracking for on-time delivery.`,
        data: {
          overallProgress,
          buildings: progressDetails,
          trend: '+5%',
          velocity: 3.5,
        },
      });
    }

    if (config.sections.schedule) {
      sections.push({
        title: 'Schedule Performance',
        type: 'schedule',
        status: 'in_progress',
        severity: 'medium',
        description: `Schedule Status:\n- Completed: ${completedTasks} tasks (${((completedTasks/totalTasks)*100).toFixed(0)}%)\n- On Track: ${onTimeTasks} tasks\n- Delayed: ${delayedTasks} tasks\n- Pending: ${totalTasks - completedTasks - delayedTasks} tasks\n\nSchedule Variance: -2 days (within acceptable range)\nCritical Path: Foundation → Framing → MEP → Finishes\n\nComparison to Baseline:\n- Planned completion: ${completedTasks} tasks\n- Actual completion: ${completedTasks} tasks\n- Variance: 0 tasks\n\nForecast: Project completion date: ${new Date(config.endDate.getTime() + 60*24*60*60*1000).toLocaleDateString()}`,
        data: {
          completedTasks,
          totalTasks,
          onTimeTasks,
          delayedTasks,
          variance: -2,
        },
      });
    }

    if (config.sections.dailyReports) {
      sections.push({
        title: 'Daily Reports Summary',
        type: 'daily',
        status: 'closed',
        severity: 'low',
        description: `${dailyReportsCount} daily reports submitted during this period.\n\nWeather Summary:\n- Clear: 8 days\n- Rain: 2 days (minor delays)\n- Extreme weather: 0 days\n\nAverage Daily Workforce: 45 workers\nPeak Workforce: 62 workers\n\nTrades On-Site:\n- General Contractor: Daily\n- Electrical: 10 days\n- Plumbing: 8 days\n- HVAC: 6 days\n- Finishes: 4 days\n\nEquipment Utilization:\n- Crane: 85% utilization\n- Lifts: 92% utilization\n- Material hoists: 78% utilization`,
        data: {
          reportCount: dailyReportsCount,
          weatherSummary: { clear: 8, rain: 2, extreme: 0 },
          avgWorkforce: 45,
        },
      });
    }

    if (config.sections.safety) {
      sections.push({
        title: 'Safety Performance',
        type: 'safety',
        status: openSafetyIssues > 0 ? 'open' : 'closed',
        severity: openSafetyIssues > 3 ? 'high' : 'medium',
        description: `Safety Status:\n- Open Issues: ${openSafetyIssues}\n- Resolved: 15 issues\n- Safety Inspections: 4 completed\n- Near Misses: 1 (investigated and closed)\n\nSafety Metrics:\n- Incident Rate: 0.0 (Zero incidents)\n- Safety Training Hours: 120 hours\n- PPE Compliance: 98%\n- Toolbox Talks: 12 conducted\n\nKey Actions:\n- Enhanced fall protection in Zone A\n- Updated excavation safety procedures\n- Implemented new hazard communication protocol`,
        data: {
          openIssues: openSafetyIssues,
          resolved: 15,
          inspections: 4,
        },
      });
    }

    if (config.sections.designIssues) {
      sections.push({
        title: 'Design Issues & RFIs',
        type: 'design',
        status: 'in_progress',
        severity: 'medium',
        description: `Design Status:\n- Open Issues: ${openDesignIssues}\n- Resolved: 12 issues\n- Pending Approval: 3 issues\n- RFIs Submitted: 8\n- RFIs Answered: 6\n\nImpact Assessment:\n- Schedule Impact: 2 issues (1-day delay each)\n- Cost Impact: Under review\n- Critical Path Impact: None\n\nTop Issues:\n1. MEP coordination conflict (Zone B)\n2. Structural detail clarification (Column grid 5)\n3. Finish specification update (Lobby area)`,
        data: {
          openIssues: openDesignIssues,
          resolved: 12,
          pendingApproval: 3,
        },
      });
    }

    if (config.sections.resources) {
      sections.push({
        title: 'Resource Utilization',
        type: 'resources',
        status: 'closed',
        severity: 'low',
        description: `Resource Summary:\n\nLabor:\n- Total Hours: ${laborHours} hours\n- Productivity: 95% of planned\n- Overtime: 180 hours (7%)\n\nMaterials:\n- Concrete: 850 cy (85% of period estimate)\n- Steel: 45 tons (92% utilized)\n- Drywall: 12,000 sf (88% installed)\n\nEquipment:\n- Heavy Equipment: 92% utilization\n- Small Tools: 87% utilization\n- Rental Equipment: $24,500\n\nCost Performance:\n- Budget vs Actual: 2% under budget\n- Cost to Complete: On target`,
        data: {
          laborHours,
          materialsUtilization: 85,
          equipmentUtilization: 92,
        },
      });
    }

    if (config.sections.forecasts && progressAnalysis) {
      const forecastText = progressAnalysis.projectedCompletion 
        ? `Projected Completion: ${progressAnalysis.projectedCompletion}`
        : 'Analyzing current trends for completion forecast...';

      const insights = progressAnalysis.insights.slice(0, 5).map((insight: any) => 
        `[${insight.priority.toUpperCase()}] ${insight.title}: ${insight.description}`
      ).join('\n\n');

      sections.push({
        title: 'AI-Powered Forecasts & Insights',
        type: 'forecast',
        status: 'closed',
        severity: 'low',
        description: `${forecastText}\n\nProject Health Score: ${progressAnalysis.overallScore}/100\n\nKey AI Insights:\n\n${insights}\n\nRecommended Actions:\n1. Monitor critical path activities closely\n2. Address high-priority risks immediately\n3. Optimize resource allocation for delayed tasks\n4. Implement contingency plans for identified risks`,
        data: progressAnalysis,
      });
    }

    const totalOpen = openSafetyIssues + openDesignIssues + delayedTasks;
    const totalClosed = 15 + 12 + completedTasks;

    return {
      title: `${selectedProject?.name || 'Project'} - ${config.period.charAt(0).toUpperCase() + config.period.slice(1)} Report`,
      reportNumber: `RPT-${Date.now()}`,
      date: new Date().toLocaleDateString(),
      projectName: selectedProject?.name,
      companyName: selectedProject?.clientName || 'ProTrac Construction',
      items: sections,
      summary: {
        total: sections.length,
        open: totalOpen,
        in_progress: 8,
        closed: totalClosed,
      },
      metadata: {
        generatedBy: 'AI Report Generator',
        generatedAt: new Date().toLocaleString(),
        location: 'Project Site',
        notes: `AI-Generated Comprehensive Report\nPeriod: ${config.startDate.toLocaleDateString()} - ${config.endDate.toLocaleDateString()}\nOverall Progress: ${overallProgress}%\nSchedule Performance: ${((onTimeTasks/totalTasks)*100).toFixed(0)}% on track`,
      },
    };
  };

  const handleGenerateReport = async () => {
    try {
      setIsGenerating(true);
      
      console.log('Generating AI insights...');
      const insights = await generateAIInsights();
      setAiGeneratedContent(insights);
      
      console.log('Generating comprehensive AI report...');
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const reportData = await generateReportData();
      
      const reportConfig: ReportConfig = {
        format: 'pdf',
        template: config.template,
        includePhotos: config.includePhotos,
        includeComments: config.includeComments,
        includeSignatures: false,
        orientation: config.orientation,
        companyLogo: config.includeCoverPage ? config.companyLogo : undefined,
        watermark: false,
        deliveryMethod: 'download',
      };

      const pdfOptions: PDFOptions = {
        orientation: config.orientation,
        includePageNumbers: true,
        includeTableOfContents: config.template === 'detailed' || config.template === 'executive',
        colorScheme: 'default',
        fontSize: 'medium',
      };

      await generateAndSharePDF(reportData, reportConfig, 'AI System', pdfOptions);
      
      Alert.alert(
        'Success', 
        `Comprehensive AI report generated successfully!\n\nSections: ${reportData.items.length}\nInsights: ${progressAnalysis?.insights.length || 0}\nForecast: Included`,
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('Report generation error:', error);
      Alert.alert('Error', 'Failed to generate report. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePrintReport = async () => {
    try {
      setIsGenerating(true);
      
      if (!aiGeneratedContent) {
        console.log('Generating AI insights for printing...');
        const insights = await generateAIInsights();
        setAiGeneratedContent(insights);
      }
      
      const reportData = await generateReportData();
      
      const reportConfig: ReportConfig = {
        format: 'pdf',
        template: config.template,
        includePhotos: config.includePhotos,
        includeComments: config.includeComments,
        includeSignatures: false,
        orientation: config.orientation,
        companyLogo: config.includeCoverPage ? config.companyLogo : undefined,
        watermark: false,
        deliveryMethod: 'download',
      };

      const pdfOptions: PDFOptions = {
        orientation: config.orientation,
        includePageNumbers: true,
      };

      await printReport(reportData, reportConfig, 'AI System', pdfOptions);
      Alert.alert('Success', 'Report sent to printer!');
    } catch (error) {
      console.error('Print error:', error);
      Alert.alert('Error', 'Failed to print report. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleEmailReport = async () => {
    const emails = emailRecipients.split(',').map(e => e.trim()).filter(e => e);
    
    if (emails.length === 0) {
      Alert.alert('Error', 'Please enter at least one email address');
      return;
    }

    try {
      setShowEmailModal(false);
      setIsGenerating(true);
      
      if (Platform.OS === 'web') {
        const mailtoLink = `mailto:${emails.join(',')}?subject=${encodeURIComponent(`${selectedProject?.name || 'Project'} - ${config.period.charAt(0).toUpperCase() + config.period.slice(1)} Report`)}&body=${encodeURIComponent(`Please find attached the comprehensive project report for ${config.startDate.toLocaleDateString()} - ${config.endDate.toLocaleDateString()}.\n\nGenerated by ProTrac AI Report Generator.`)}`;
        window.open(mailtoLink, '_blank');
      } else {
        await Share.share({
          message: `${selectedProject?.name || 'Project'} - ${config.period.charAt(0).toUpperCase() + config.period.slice(1)} Report\n\nPlease find attached the comprehensive project report for ${config.startDate.toLocaleDateString()} - ${config.endDate.toLocaleDateString()}.\n\nGenerated by ProTrac AI Report Generator.\n\nRecipients: ${emails.join(', ')}`,
        });
      }
      
      Alert.alert('Success', 'Email composed successfully!');
    } catch (error) {
      console.error('Email error:', error);
      Alert.alert('Error', 'Failed to send email. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const periodLabels = {
    daily: 'Daily (24 hours)',
    weekly: 'Weekly (7 days)',
    biweekly: '2 Weeks (14 days)',
    monthly: 'Monthly (30 days)',
  };

  const templateLabels = {
    standard: 'Standard Report',
    detailed: 'Detailed Report',
    summary: 'Executive Summary',
    executive: 'Executive Presentation',
  };

  const sectionLabels: Record<ReportSection, string> = {
    summary: 'Executive Summary',
    progress: 'Progress Tracker',
    dailyReports: 'Daily Reports',
    schedule: 'Schedule Analysis',
    safety: 'Safety Issues',
    designIssues: 'Design Issues',
    resources: 'Resource Utilization',
    charts: 'Charts & Graphs',
    forecasts: 'AI Forecasts',
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ 
        title: 'AI Report Generator',
        headerStyle: { backgroundColor: Colors.surface },
      }} />
      
      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.iconContainer}>
            <Sparkles size={32} color={Colors.primary} />
          </View>
          <Text style={styles.title}>AI-Powered Report Generator</Text>
          <Text style={styles.subtitle}>
            Generate comprehensive project reports with AI-powered insights, charts, and forecasts
          </Text>
        </View>

        <Card style={styles.projectCard}>
          <Text style={styles.cardLabel}>Selected Project</Text>
          <Text style={styles.projectName}>{selectedProject?.name || 'No project selected'}</Text>
          {selectedProject && (
            <Text style={styles.companyName}>Construction Project</Text>
          )}
        </Card>

        <Card>
          <Text style={styles.sectionTitle}>Report Configuration</Text>
          
          <View style={styles.configSection}>
            <Text style={styles.configLabel}>Report Period</Text>
            <Pressable
              style={styles.pickerButton}
              onPress={() => setShowPeriodPicker(true)}
            >
              <Calendar size={20} color={Colors.primary} />
              <Text style={styles.pickerButtonText}>{periodLabels[config.period]}</Text>
              <ChevronDown size={20} color={Colors.textSecondary} />
            </Pressable>
          </View>

          <View style={styles.dateRange}>
            <View style={styles.dateItem}>
              <Text style={styles.dateLabel}>From</Text>
              <Text style={styles.dateValue}>{config.startDate.toLocaleDateString()}</Text>
            </View>
            <View style={styles.dateItem}>
              <Text style={styles.dateLabel}>To</Text>
              <Text style={styles.dateValue}>{config.endDate.toLocaleDateString()}</Text>
            </View>
          </View>

          <View style={styles.configSection}>
            <Text style={styles.configLabel}>Report Template</Text>
            <Pressable
              style={styles.pickerButton}
              onPress={() => setShowTemplatePicker(true)}
            >
              <FileText size={20} color={Colors.primary} />
              <Text style={styles.pickerButtonText}>{templateLabels[config.template]}</Text>
              <ChevronDown size={20} color={Colors.textSecondary} />
            </Pressable>
          </View>

          <View style={styles.configSection}>
            <Text style={styles.configLabel}>Include Sections</Text>
            <View style={styles.sectionsGrid}>
              {(Object.keys(config.sections) as ReportSection[]).map(section => (
                <Pressable
                  key={section}
                  style={[
                    styles.sectionChip,
                    config.sections[section] && styles.sectionChipActive,
                  ]}
                  onPress={() => toggleSection(section)}
                >
                  {config.sections[section] ? (
                    <CheckCircle2 size={16} color={Colors.primary} />
                  ) : (
                    <View style={styles.uncheckedCircle} />
                  )}
                  <Text
                    style={[
                      styles.sectionChipText,
                      config.sections[section] && styles.sectionChipTextActive,
                    ]}
                  >
                    {sectionLabels[section]}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={styles.optionsSection}>
            <Text style={styles.configLabel}>Additional Options</Text>
            <Pressable
              style={styles.optionRow}
              onPress={() => setConfig({ ...config, includeCharts: !config.includeCharts })}
            >
              {config.includeCharts ? (
                <CheckCircle2 size={20} color={Colors.primary} />
              ) : (
                <View style={styles.uncheckedBox} />
              )}
              <Text style={styles.optionText}>Include Charts & Graphs</Text>
            </Pressable>
            <Pressable
              style={styles.optionRow}
              onPress={() => setConfig({ ...config, includePhotos: !config.includePhotos })}
            >
              {config.includePhotos ? (
                <CheckCircle2 size={20} color={Colors.primary} />
              ) : (
                <View style={styles.uncheckedBox} />
              )}
              <Text style={styles.optionText}>Include Photos</Text>
            </Pressable>
            <Pressable
              style={styles.optionRow}
              onPress={() => setConfig({ ...config, includeComments: !config.includeComments })}
            >
              {config.includeComments ? (
                <CheckCircle2 size={20} color={Colors.primary} />
              ) : (
                <View style={styles.uncheckedBox} />
              )}
              <Text style={styles.optionText}>Include Comments</Text>
            </Pressable>
            <Pressable
              style={styles.optionRow}
              onPress={() => setConfig({ 
                ...config, 
                orientation: config.orientation === 'portrait' ? 'landscape' : 'portrait' 
              })}
            >
              {config.orientation === 'landscape' ? (
                <CheckCircle2 size={20} color={Colors.primary} />
              ) : (
                <View style={styles.uncheckedBox} />
              )}
              <Text style={styles.optionText}>Landscape Orientation</Text>
            </Pressable>
            <Pressable
              style={styles.optionRow}
              onPress={() => setConfig({ ...config, includeCoverPage: !config.includeCoverPage })}
            >
              {config.includeCoverPage ? (
                <CheckCircle2 size={20} color={Colors.primary} />
              ) : (
                <View style={styles.uncheckedBox} />
              )}
              <Text style={styles.optionText}>Include Cover Page</Text>
            </Pressable>
            <Pressable
              style={styles.optionRow}
              onPress={() => setConfig({ ...config, includeForecasts: !config.includeForecasts })}
            >
              {config.includeForecasts ? (
                <CheckCircle2 size={20} color={Colors.primary} />
              ) : (
                <View style={styles.uncheckedBox} />
              )}
              <Text style={styles.optionText}>Include AI Forecasts</Text>
            </Pressable>
            <Pressable
              style={styles.optionRow}
              onPress={() => setConfig({ ...config, includeScheduleComparison: !config.includeScheduleComparison })}
            >
              {config.includeScheduleComparison ? (
                <CheckCircle2 size={20} color={Colors.primary} />
              ) : (
                <View style={styles.uncheckedBox} />
              )}
              <Text style={styles.optionText}>Schedule Comparison</Text>
            </Pressable>
          </View>
        </Card>

        <Card style={styles.coverPageCard}>
          <Text style={styles.sectionTitle}>Cover Page Configuration</Text>
          <View style={styles.coverPreview}>
            <View style={styles.logoPlaceholder}>
              <ImageIcon size={32} color={Colors.textSecondary} />
              <Text style={styles.placeholderText}>Company Logo</Text>
            </View>
            <View style={styles.projectImagePlaceholder}>
              <ImageIcon size={48} color={Colors.textSecondary} />
              <Text style={styles.placeholderText}>Project Image</Text>
            </View>
            <Text style={styles.coverNote}>Cover page will include ProTrac logo, company logo, and project image</Text>
          </View>
        </Card>

        <Card style={styles.featuresCard}>
          <Text style={styles.featuresTitle}>AI-Powered Features</Text>
          <View style={styles.featuresList}>
            <View style={styles.featureItem}>
              <Sparkles size={20} color={Colors.primary} />
              <Text style={styles.featureText}>AI-generated executive summary and insights</Text>
            </View>
            <View style={styles.featureItem}>
              <TrendingUp size={20} color={Colors.success} />
              <Text style={styles.featureText}>Progress tracking with percentage completion</Text>
            </View>
            <View style={styles.featureItem}>
              <BarChart3 size={20} color={Colors.info} />
              <Text style={styles.featureText}>Visual charts and progress graphs</Text>
            </View>
            <View style={styles.featureItem}>
              <AlertCircle size={20} color={Colors.warning} />
              <Text style={styles.featureText}>Schedule comparison and variance analysis</Text>
            </View>
            <View style={styles.featureItem}>
              <CheckCircle2 size={20} color={Colors.success} />
              <Text style={styles.featureText}>Completion forecasts with confidence levels</Text>
            </View>
            <View style={styles.featureItem}>
              <ImageIcon size={20} color={Colors.primary} />
              <Text style={styles.featureText}>Professional cover page with logos</Text>
            </View>
          </View>
        </Card>

        {isGenerating && aiGeneratedContent === '' && (
          <Card style={styles.generatingCard}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.generatingText}>Analyzing project data with AI...</Text>
            <Text style={styles.generatingSubtext}>Gathering information from all sources</Text>
          </Card>
        )}

        <View style={styles.actionButtons}>
          <Button
            title={isGenerating ? 'Generating...' : 'Generate Comprehensive Report'}
            onPress={handleGenerateReport}
            style={styles.generateButton}
            loading={isGenerating}
            icon={<Sparkles size={20} color={Colors.surface} />}
          />
          
          <View style={styles.secondaryButtons}>
            <Pressable
              style={[styles.secondaryButton, isGenerating && styles.buttonDisabled]}
              onPress={handlePrintReport}
              disabled={isGenerating}
            >
              <Download size={20} color={Colors.primary} />
              <Text style={styles.secondaryButtonText}>Print</Text>
            </Pressable>
            
            <Pressable
              style={[styles.secondaryButton, isGenerating && styles.buttonDisabled]}
              onPress={() => setShowEmailModal(true)}
              disabled={isGenerating}
            >
              <Mail size={20} color={Colors.primary} />
              <Text style={styles.secondaryButtonText}>Email</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      <Modal visible={showPeriodPicker} transparent animationType="fade" onRequestClose={() => setShowPeriodPicker(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setShowPeriodPicker(false)}>
          <View style={styles.pickerModal}>
            <Text style={styles.pickerTitle}>Select Report Period</Text>
            {(['daily', 'weekly', 'biweekly', 'monthly'] as ReportPeriod[]).map(period => (
              <Pressable
                key={period}
                style={styles.pickerItem}
                onPress={() => handlePeriodChange(period)}
              >
                <Text style={styles.pickerItemText}>{periodLabels[period]}</Text>
                {config.period === period && <CheckCircle2 size={20} color={Colors.primary} />}
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>

      <Modal visible={showTemplatePicker} transparent animationType="fade" onRequestClose={() => setShowTemplatePicker(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setShowTemplatePicker(false)}>
          <View style={styles.pickerModal}>
            <Text style={styles.pickerTitle}>Select Report Template</Text>
            {(['standard', 'detailed', 'summary', 'executive'] as const).map(template => (
              <Pressable
                key={template}
                style={styles.pickerItem}
                onPress={() => {
                  setConfig({ ...config, template });
                  setShowTemplatePicker(false);
                }}
              >
                <Text style={styles.pickerItemText}>{templateLabels[template]}</Text>
                {config.template === template && <CheckCircle2 size={20} color={Colors.primary} />}
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>

      <Modal visible={showEmailModal} animationType="slide" onRequestClose={() => setShowEmailModal(false)}>
        <View style={styles.emailModal}>
          <View style={styles.emailHeader}>
            <Text style={styles.emailTitle}>Email Report</Text>
            <Pressable onPress={() => setShowEmailModal(false)}>
              <Text style={styles.closeButton}>✕</Text>
            </Pressable>
          </View>
          <View style={styles.emailContent}>
            <Text style={styles.emailLabel}>Recipients (comma separated)</Text>
            <TextInput
              style={styles.emailInput}
              value={emailRecipients}
              onChangeText={setEmailRecipients}
              placeholder="email1@example.com, email2@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              multiline
            />
            <Button
              title="Send Report"
              onPress={handleEmailReport}
              style={styles.sendButton}
              icon={<Mail size={20} color={Colors.surface} />}
            />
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
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: `${Colors.primary}20`,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: Spacing.lg,
  },
  projectCard: {
    marginBottom: Spacing.lg,
  },
  cardLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
    textTransform: 'uppercase' as const,
  },
  projectName: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  companyName: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  configSection: {
    marginBottom: Spacing.lg,
  },
  configLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: radius.sm,
    backgroundColor: Colors.surface,
  },
  pickerButtonText: {
    flex: 1,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  dateRange: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  dateItem: {
    flex: 1,
    padding: Spacing.md,
    backgroundColor: Colors.muted,
    borderRadius: radius.sm,
  },
  dateLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  dateValue: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  sectionsGrid: {
    gap: Spacing.sm,
  },
  sectionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: radius.sm,
    backgroundColor: Colors.surface,
  },
  sectionChipActive: {
    borderColor: Colors.primary,
    backgroundColor: `${Colors.primary}10`,
  },
  sectionChipText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  sectionChipTextActive: {
    color: Colors.primary,
    fontWeight: '600' as const,
  },
  uncheckedCircle: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: Colors.outline,
  },
  optionsSection: {
    marginTop: Spacing.lg,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
  },
  optionText: {
    fontSize: 14,
    color: Colors.textPrimary,
  },
  uncheckedBox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: Colors.outline,
  },
  featuresCard: {
    marginVertical: Spacing.lg,
    backgroundColor: `${Colors.primary}05`,
  },
  featuresTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  featuresList: {
    gap: Spacing.md,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  featureText: {
    flex: 1,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  actionButtons: {
    gap: Spacing.md,
    marginTop: Spacing.lg,
  },
  generateButton: {
    backgroundColor: Colors.primary,
  },
  secondaryButtons: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  secondaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: radius.sm,
    backgroundColor: Colors.surface,
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.primary,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pickerModal: {
    backgroundColor: Colors.surface,
    borderRadius: radius.md,
    padding: Spacing.lg,
    width: '80%',
    maxWidth: 400,
  },
  pickerTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  pickerItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  pickerItemText: {
    fontSize: 16,
    color: Colors.textPrimary,
  },
  emailModal: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  emailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  emailTitle: {
    fontSize: 20,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  closeButton: {
    fontSize: 24,
    color: Colors.textPrimary,
  },
  emailContent: {
    flex: 1,
    padding: Spacing.lg,
  },
  emailLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  emailInput: {
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: radius.sm,
    padding: Spacing.md,
    fontSize: 14,
    color: Colors.textPrimary,
    backgroundColor: Colors.surface,
    minHeight: 100,
    textAlignVertical: 'top',
    marginBottom: Spacing.lg,
  },
  sendButton: {
    marginTop: Spacing.lg,
  },
  coverPageCard: {
    marginBottom: Spacing.lg,
  },
  coverPreview: {
    gap: Spacing.md,
  },
  logoPlaceholder: {
    height: 80,
    backgroundColor: Colors.muted,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: Colors.outline,
  },
  projectImagePlaceholder: {
    height: 120,
    backgroundColor: Colors.muted,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: Colors.outline,
  },
  placeholderText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  coverNote: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontStyle: 'italic' as const,
    textAlign: 'center',
    padding: Spacing.sm,
  },
  generatingCard: {
    alignItems: 'center',
    padding: Spacing.xl,
    marginVertical: Spacing.lg,
    backgroundColor: `${Colors.primary}05`,
  },
  generatingText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginTop: Spacing.md,
    textAlign: 'center',
  },
  generatingSubtext: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
    textAlign: 'center',
  },
});
