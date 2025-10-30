import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BarChart3, TrendingUp, AlertCircle, CheckCircle, Filter, ChevronDown, FileDown, Sparkles } from 'lucide-react-native';
import { useState, useEffect } from 'react';
import { router } from 'expo-router';
import Card from '@/components/Card';
import Header from '@/components/Header';
import Colors from '@/constants/colors';
import Spacing, { radius } from '@/constants/spacing';
import { useApp } from '@/contexts/AppContext';
import { MOCK_COMPANIES, MOCK_TRADE_CATEGORIES } from '@/utils/mockData';
import WeatherGraph from '@/components/WeatherGraph';
import { weatherService } from '@/services/weatherService';
import { WeatherData, WeatherDelay } from '@/types';

type ReportType = 'progress' | 'defects' | 'design_issues' | 'safety';
type StatusType = 'open' | 'in_progress' | 'closed' | 'overdue';

export default function ReportingScreen() {
  const { buildings, selectedProject } = useApp();
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [showTypePicker, setShowTypePicker] = useState(false);
  const [showCompanyPicker, setShowCompanyPicker] = useState(false);
  const [showTradePicker, setShowTradePicker] = useState(false);
  const [showBuildingPicker, setShowBuildingPicker] = useState(false);
  const [showFloorPicker, setShowFloorPicker] = useState(false);
  const [showRoomPicker, setShowRoomPicker] = useState(false);
  
  const [weatherHistory, setWeatherHistory] = useState<{ date: string; weather: WeatherData }[]>([]);
  const [weatherDelays, setWeatherDelays] = useState<WeatherDelay[]>([]);
  const [loadingWeather, setLoadingWeather] = useState(true);

  const [filters, setFilters] = useState({
    type: '' as ReportType | '',
    companyId: '',
    tradeId: '',
    buildingId: '',
    floorId: '',
    roomId: '',
  });
  const mockDefectsData = [
    { id: '1', type: 'defects', status: 'open' as StatusType, trade: 'Electrical', company: 'ABC Construction', building: 'Building A', floor: 'Ground Floor', room: '101' },
    { id: '2', type: 'defects', status: 'in_progress' as StatusType, trade: 'Plumbing', company: 'ABC Construction', building: 'Building A', floor: '1st Floor', room: '201' },
    { id: '3', type: 'defects', status: 'closed' as StatusType, trade: 'Electrical', company: 'XYZ Electrical', building: 'Building B', floor: 'Ground Floor', room: '101' },
    { id: '4', type: 'defects', status: 'overdue' as StatusType, trade: 'HVAC', company: 'ABC Construction', building: 'Building A', floor: 'Ground Floor', room: '102' },
    { id: '5', type: 'defects', status: 'open' as StatusType, trade: 'Finishes', company: 'XYZ Electrical', building: 'Building A', floor: '1st Floor', room: '202' },
    { id: '6', type: 'defects', status: 'in_progress' as StatusType, trade: 'Electrical', company: 'ABC Construction', building: 'Building A', floor: 'Ground Floor', room: '103' },
  ];

  const mockDesignIssuesData = [
    { id: '1', type: 'design_issues', status: 'open' as StatusType, trade: 'Electrical', company: 'ABC Construction', building: 'Building A', floor: 'Ground Floor', room: '101' },
    { id: '2', type: 'design_issues', status: 'in_progress' as StatusType, trade: 'Plumbing', company: 'XYZ Electrical', building: 'Building A', floor: '1st Floor', room: '201' },
    { id: '3', type: 'design_issues', status: 'closed' as StatusType, trade: 'HVAC', company: 'ABC Construction', building: 'Building B', floor: 'Ground Floor', room: '101' },
    { id: '4', type: 'design_issues', status: 'overdue' as StatusType, trade: 'Finishes', company: 'XYZ Electrical', building: 'Building A', floor: 'Ground Floor', room: '102' },
  ];

  const mockSafetyData = [
    { id: '1', type: 'safety', status: 'open' as StatusType, trade: 'General', company: 'ABC Construction', building: 'Building A', floor: 'Ground Floor', room: '101' },
    { id: '2', type: 'safety', status: 'in_progress' as StatusType, trade: 'Electrical', company: 'XYZ Electrical', building: 'Building A', floor: '1st Floor', room: '201' },
    { id: '3', type: 'safety', status: 'closed' as StatusType, trade: 'General', company: 'ABC Construction', building: 'Building B', floor: 'Ground Floor', room: '101' },
    { id: '4', type: 'safety', status: 'overdue' as StatusType, trade: 'Plumbing', company: 'ABC Construction', building: 'Building A', floor: 'Ground Floor', room: '102' },
    { id: '5', type: 'safety', status: 'open' as StatusType, trade: 'HVAC', company: 'XYZ Electrical', building: 'Building A', floor: '1st Floor', room: '202' },
  ];

  const allReportsData = [...mockDefectsData, ...mockDesignIssuesData, ...mockSafetyData];

  const getFilteredData = () => {
    return allReportsData.filter(item => {
      if (filters.type && item.type !== filters.type) return false;
      if (filters.companyId && item.company !== MOCK_COMPANIES.find(c => c.id === filters.companyId)?.name) return false;
      if (filters.tradeId) {
        const allTrades = MOCK_TRADE_CATEGORIES.flatMap(d => d.categories || []).flatMap(c => c.trades || []);
        const trade = allTrades.find(t => t.id === filters.tradeId);
        if (trade && item.trade !== trade.title) return false;
      }
      if (filters.buildingId && item.building !== buildings.find(b => b.id === filters.buildingId)?.name) return false;
      if (filters.floorId) {
        const floor = buildings.find(b => b.id === filters.buildingId)?.floors.find(f => f.id === filters.floorId);
        if (floor && item.floor !== floor.name) return false;
      }
      return true;
    });
  };

  const filteredData = getFilteredData();

  const getStatusCounts = (data: typeof allReportsData) => {
    return {
      open: data.filter(d => d.status === 'open').length,
      in_progress: data.filter(d => d.status === 'in_progress').length,
      closed: data.filter(d => d.status === 'closed').length,
      overdue: data.filter(d => d.status === 'overdue').length,
    };
  };

  const getTradeBreakdown = (data: typeof allReportsData) => {
    const trades = [...new Set(data.map(d => d.trade))];
    return trades.map(trade => ({
      trade,
      open: data.filter(d => d.trade === trade && d.status === 'open').length,
      in_progress: data.filter(d => d.trade === trade && d.status === 'in_progress').length,
      closed: data.filter(d => d.trade === trade && d.status === 'closed').length,
      overdue: data.filter(d => d.trade === trade && d.status === 'overdue').length,
      total: data.filter(d => d.trade === trade).length,
    }));
  };

  const defectsStatusCounts = getStatusCounts(mockDefectsData);
  const designIssuesStatusCounts = getStatusCounts(mockDesignIssuesData);
  const safetyStatusCounts = getStatusCounts(mockSafetyData);

  const defectsTradeBreakdown = getTradeBreakdown(mockDefectsData);
  const designIssuesTradeBreakdown = getTradeBreakdown(mockDesignIssuesData);
  const safetyTradeBreakdown = getTradeBreakdown(mockSafetyData);

  const progressData = [
    { floor: 'Ground Floor', progress: 85 },
    { floor: '1st Floor', progress: 65 },
    { floor: '2nd Floor', progress: 45 },
    { floor: '3rd Floor', progress: 25 },
  ];

  const defectsByTrade = [
    { trade: 'Electrical', count: 12 },
    { trade: 'Plumbing', count: 8 },
    { trade: 'Finishes', count: 15 },
    { trade: 'HVAC', count: 5 },
  ];

  const getProgressColor = (progress: number) => {
    if (progress >= 70) return Colors.success;
    if (progress >= 40) return Colors.warning;
    return Colors.danger;
  };

  const getStatusColor = (status: StatusType) => {
    switch (status) {
      case 'open': return Colors.danger;
      case 'in_progress': return Colors.warning;
      case 'closed': return Colors.success;
      case 'overdue': return '#8B0000';
      default: return Colors.textSecondary;
    }
  };

  const handleApplyFilters = () => {
    setShowFilterModal(false);
  };

  const handleClearFilters = () => {
    setFilters({
      type: '',
      companyId: '',
      tradeId: '',
      buildingId: '',
      floorId: '',
      roomId: '',
    });
  };

  const handleExportCSV = () => {
    Alert.alert('Export', 'Generating CSV file...');
  };

  const handleExportPDF = () => {
    Alert.alert('Export', 'Generating PDF file in landscape format...');
  };

  const renderPieChart = (data: { open: number; in_progress: number; closed: number; overdue: number }, title: string) => {
    const total = data.open + data.in_progress + data.closed + data.overdue;
    if (total === 0) return null;

    const segments = [
      { label: 'Open', value: data.open, color: Colors.danger },
      { label: 'In Progress', value: data.in_progress, color: Colors.warning },
      { label: 'Closed', value: data.closed, color: Colors.success },
      { label: 'Overdue', value: data.overdue, color: '#8B0000' },
    ].filter(s => s.value > 0);

    return (
      <Card style={styles.chartCard}>
        <View style={styles.chartHeader}>
          <Text style={styles.chartTitle}>{title}</Text>
          <Text style={styles.chartSubtitle}>Status distribution</Text>
        </View>
        <View style={styles.pieChartContainer}>
          <View style={styles.pieChart}>
            {segments.map((segment, index) => {
              const percentage = (segment.value / total) * 100;
              return (
                <View key={index} style={styles.pieSegmentInfo}>
                  <View style={[styles.pieColorBox, { backgroundColor: segment.color }]} />
                  <Text style={styles.pieLabel}>{segment.label}</Text>
                  <Text style={styles.pieValue}>{segment.value} ({percentage.toFixed(0)}%)</Text>
                </View>
              );
            })}
          </View>
        </View>
      </Card>
    );
  };

  const renderTradeChart = (data: ReturnType<typeof getTradeBreakdown>, title: string) => {
    if (data.length === 0) return null;

    const maxTotal = Math.max(...data.map(d => d.total));

    return (
      <Card style={styles.chartCard}>
        <View style={styles.chartHeader}>
          <Text style={styles.chartTitle}>{title}</Text>
          <Text style={styles.chartSubtitle}>Breakdown by trade and status</Text>
        </View>
        <View style={styles.chart}>
          {data.map((item, index) => (
            <View key={index} style={styles.tradeChartRow}>
              <Text style={styles.chartLabel}>{item.trade}</Text>
              <View style={styles.stackedBarContainer}>
                {item.overdue > 0 && (
                  <View
                    style={[
                      styles.stackedBar,
                      {
                        width: `${(item.overdue / maxTotal) * 100}%`,
                        backgroundColor: '#8B0000',
                      },
                    ]}
                  />
                )}
                {item.open > 0 && (
                  <View
                    style={[
                      styles.stackedBar,
                      {
                        width: `${(item.open / maxTotal) * 100}%`,
                        backgroundColor: Colors.danger,
                      },
                    ]}
                  />
                )}
                {item.in_progress > 0 && (
                  <View
                    style={[
                      styles.stackedBar,
                      {
                        width: `${(item.in_progress / maxTotal) * 100}%`,
                        backgroundColor: Colors.warning,
                      },
                    ]}
                  />
                )}
                {item.closed > 0 && (
                  <View
                    style={[
                      styles.stackedBar,
                      {
                        width: `${(item.closed / maxTotal) * 100}%`,
                        backgroundColor: Colors.success,
                      },
                    ]}
                  />
                )}
              </View>
              <Text style={styles.chartValue}>{item.total}</Text>
            </View>
          ))}
        </View>
        <View style={styles.legendContainer}>
          <View style={styles.legendItem}>
            <View style={[styles.legendBox, { backgroundColor: '#8B0000' }]} />
            <Text style={styles.legendText}>Overdue</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendBox, { backgroundColor: Colors.danger }]} />
            <Text style={styles.legendText}>Open</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendBox, { backgroundColor: Colors.warning }]} />
            <Text style={styles.legendText}>In Progress</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendBox, { backgroundColor: Colors.success }]} />
            <Text style={styles.legendText}>Closed</Text>
          </View>
        </View>
      </Card>
    );
  };

  const selectedBuilding = buildings.find(b => b.id === filters.buildingId);
  const selectedFloor = selectedBuilding?.floors.find(f => f.id === filters.floorId);

  useEffect(() => {
    const loadWeatherData = async () => {
      if (!selectedProject) return;
      
      try {
        setLoadingWeather(true);
        
        const delays = await weatherService.getWeatherDelays(selectedProject.id);
        setWeatherDelays(delays);
        
        const mockHistoricalData: { date: string; weather: WeatherData }[] = [];
        const today = new Date();
        
        for (let i = 30; i >= 0; i--) {
          const date = new Date(today);
          date.setDate(date.getDate() - i);
          const dateStr = date.toISOString().split('T')[0];
          
          const baseTemp = 20 + Math.sin(i / 5) * 8;
          const randomVariation = (Math.random() - 0.5) * 6;
          const temp = Math.round(baseTemp + randomVariation);
          
          const conditions = ['Clear', 'Clouds', 'Rain', 'Drizzle'];
          const weights = i % 7 === 0 ? [0.3, 0.3, 0.3, 0.1] : [0.5, 0.3, 0.15, 0.05];
          const rand = Math.random();
          let condition = 'Clear';
          let cumulative = 0;
          for (let j = 0; j < conditions.length; j++) {
            cumulative += weights[j];
            if (rand < cumulative) {
              condition = conditions[j];
              break;
            }
          }
          
          mockHistoricalData.push({
            date: dateStr,
            weather: {
              temperature: temp,
              feelsLike: temp - 2,
              humidity: 60 + Math.random() * 20,
              pressure: 1013,
              windSpeed: 5 + Math.random() * 10,
              windDirection: Math.random() * 360,
              cloudCoverage: condition === 'Clear' ? 10 : condition === 'Clouds' ? 60 : 90,
              visibility: 10000,
              description: condition.toLowerCase(),
              mainCondition: condition,
              icon: '01d',
              timestamp: date.toISOString(),
            },
          });
        }
        
        setWeatherHistory(mockHistoricalData);
      } catch (error) {
        console.error('Error loading weather data:', error);
      } finally {
        setLoadingWeather(false);
      }
    };
    
    loadWeatherData();
  }, [selectedProject]);

  return (
    <View style={styles.container}>
      <Header title="Reporting & Analytics" />
      
      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Reporting & Analytics</Text>
          <Text style={styles.subtitle}>Overview of project metrics and KPIs</Text>
        </View>

        <Pressable 
          style={styles.aiReportButton}
          onPress={() => router.push('/ai-report-generator')}
        >
          <View style={styles.aiReportContent}>
            <View style={styles.aiReportIcon}>
              <Sparkles size={24} color={Colors.surface} />
            </View>
            <View style={styles.aiReportText}>
              <Text style={styles.aiReportTitle}>AI-Powered Comprehensive Report</Text>
              <Text style={styles.aiReportSubtitle}>Generate detailed reports with insights, charts, and forecasts</Text>
            </View>
          </View>
        </Pressable>

        <Card style={styles.reportMatrixCard}>
          <View style={styles.reportMatrixHeader}>
            <Text style={styles.reportMatrixTitle}>Report Matrix</Text>
            <Pressable
              style={styles.filterButton}
              onPress={() => setShowFilterModal(true)}
            >
              <Filter size={18} color={Colors.primary} />
              <Text style={styles.filterButtonText}>Filters</Text>
            </Pressable>
          </View>

          {(filters.type || filters.companyId || filters.tradeId || filters.buildingId) && (
            <View style={styles.activeFilters}>
              <Text style={styles.activeFiltersLabel}>Active Filters:</Text>
              <View style={styles.filterTags}>
                {filters.type && (
                  <View style={styles.filterTag}>
                    <Text style={styles.filterTagText}>
                      {filters.type.replace('_', ' ')}
                    </Text>
                  </View>
                )}
                {filters.companyId && (
                  <View style={styles.filterTag}>
                    <Text style={styles.filterTagText}>
                      {MOCK_COMPANIES.find(c => c.id === filters.companyId)?.name}
                    </Text>
                  </View>
                )}
                {filters.tradeId && (
                  <View style={styles.filterTag}>
                    <Text style={styles.filterTagText}>
                      {MOCK_TRADE_CATEGORIES.flatMap(d => d.categories || []).flatMap(c => c.trades || []).find(t => t.id === filters.tradeId)?.title || 'Trade'}
                    </Text>
                  </View>
                )}
                {filters.buildingId && (
                  <View style={styles.filterTag}>
                    <Text style={styles.filterTagText}>
                      {buildings.find(b => b.id === filters.buildingId)?.name}
                    </Text>
                  </View>
                )}
              </View>
              <Pressable onPress={handleClearFilters}>
                <Text style={styles.clearFiltersText}>Clear All</Text>
              </Pressable>
            </View>
          )}

          <View style={styles.summarySection}>
            <Text style={styles.summaryTitle}>Summary</Text>
            <View style={styles.summaryGrid}>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryValue, { color: Colors.danger }]}>
                  {getStatusCounts(filteredData).open}
                </Text>
                <Text style={styles.summaryLabel}>Open</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryValue, { color: Colors.warning }]}>
                  {getStatusCounts(filteredData).in_progress}
                </Text>
                <Text style={styles.summaryLabel}>In Progress</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryValue, { color: Colors.success }]}>
                  {getStatusCounts(filteredData).closed}
                </Text>
                <Text style={styles.summaryLabel}>Closed</Text>
              </View>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryValue, { color: '#8B0000' }]}>
                  {getStatusCounts(filteredData).overdue}
                </Text>
                <Text style={styles.summaryLabel}>Overdue</Text>
              </View>
            </View>
          </View>

          <View style={styles.exportButtons}>
            <Pressable style={styles.exportButton} onPress={handleExportCSV}>
              <FileDown size={18} color={Colors.primary} />
              <Text style={styles.exportButtonText}>Export CSV</Text>
            </Pressable>
            <Pressable style={styles.exportButton} onPress={handleExportPDF}>
              <FileDown size={18} color={Colors.primary} />
              <Text style={styles.exportButtonText}>Export PDF</Text>
            </Pressable>
          </View>
        </Card>

        <View style={styles.metricsGrid}>
          <Card style={styles.metricCard}>
            <View style={[styles.metricIcon, { backgroundColor: `${Colors.success}20` }]}>
              <CheckCircle size={24} color={Colors.success} />
            </View>
            <Text style={styles.metricValue}>68%</Text>
            <Text style={styles.metricLabel}>Overall Progress</Text>
          </Card>

          <Card style={styles.metricCard}>
            <View style={[styles.metricIcon, { backgroundColor: `${Colors.danger}20` }]}>
              <AlertCircle size={24} color={Colors.danger} />
            </View>
            <Text style={styles.metricValue}>23</Text>
            <Text style={styles.metricLabel}>Open Defects</Text>
          </Card>

          <Card style={styles.metricCard}>
            <View style={[styles.metricIcon, { backgroundColor: `${Colors.warning}20` }]}>
              <TrendingUp size={24} color={Colors.warning} />
            </View>
            <Text style={styles.metricValue}>5</Text>
            <Text style={styles.metricLabel}>Design Issues</Text>
          </Card>

          <Card style={styles.metricCard}>
            <View style={[styles.metricIcon, { backgroundColor: `${Colors.info}20` }]}>
              <BarChart3 size={24} color={Colors.info} />
            </View>
            <Text style={styles.metricValue}>12</Text>
            <Text style={styles.metricLabel}>Daily Reports</Text>
          </Card>
        </View>

        <Card style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <Text style={styles.chartTitle}>Progress by Floor</Text>
            <Text style={styles.chartSubtitle}>Completion percentage</Text>
          </View>
          <View style={styles.chart}>
            {progressData.map((item, index) => (
              <View key={index} style={styles.chartRow}>
                <Text style={styles.chartLabel}>{item.floor}</Text>
                <View style={styles.barContainer}>
                  <View
                    style={[
                      styles.bar,
                      {
                        width: `${item.progress}%`,
                        backgroundColor: getProgressColor(item.progress),
                      },
                    ]}
                  />
                </View>
                <Text style={styles.chartValue}>{item.progress}%</Text>
              </View>
            ))}
          </View>
        </Card>

        <Card style={styles.chartCard}>
          {!loadingWeather && weatherHistory.length > 0 && (
            <WeatherGraph
              weatherHistory={weatherHistory}
              weatherDelays={weatherDelays}
              onDelayPress={(delay) => {
                Alert.alert(
                  'Weather Delay Details',
                  `Date: ${new Date(delay.date).toLocaleDateString()}\n` +
                  `Reason: ${delay.reason.replace('_', ' ').toUpperCase()}\n` +
                  `Duration: ${delay.delayHours} hours\n` +
                  `Description: ${delay.description}\n\n` +
                  `Affected Activities:\n${delay.affectedActivities.join('\n')}`,
                  [{ text: 'OK' }]
                );
              }}
            />
          )}
          {loadingWeather && (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Loading weather data...</Text>
            </View>
          )}
        </Card>

        {renderPieChart(defectsStatusCounts, 'Defects by Status')}
        {renderTradeChart(defectsTradeBreakdown, 'Defects by Trade')}
        {renderPieChart(designIssuesStatusCounts, 'Design Issues by Status')}
        {renderTradeChart(designIssuesTradeBreakdown, 'Design Issues by Trade')}
        {renderPieChart(safetyStatusCounts, 'Safety Issues by Status')}
        {renderTradeChart(safetyTradeBreakdown, 'Safety Issues by Trade')}
      </ScrollView>

      <Modal
        visible={showFilterModal}
        animationType="slide"
        onRequestClose={() => setShowFilterModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Filter Reports</Text>
            <Pressable onPress={() => setShowFilterModal(false)}>
              <Text style={styles.closeButton}>✕</Text>
            </Pressable>
          </View>

          <ScrollView style={styles.modalContent}>
            <Card style={styles.formSection}>
              <Text style={styles.formLabel}>Report Type</Text>
              <Pressable
                style={styles.pickerButton}
                onPress={() => setShowTypePicker(true)}
              >
                <Text style={styles.pickerButtonText}>
                  {filters.type ? filters.type.replace('_', ' ').toUpperCase() : 'All Types'}
                </Text>
                <ChevronDown size={20} color={Colors.textSecondary} />
              </Pressable>
            </Card>

            <Card style={styles.formSection}>
              <Text style={styles.formLabel}>Company</Text>
              <Pressable
                style={styles.pickerButton}
                onPress={() => setShowCompanyPicker(true)}
              >
                <Text style={styles.pickerButtonText}>
                  {MOCK_COMPANIES.find(c => c.id === filters.companyId)?.name || 'All Companies'}
                </Text>
                <ChevronDown size={20} color={Colors.textSecondary} />
              </Pressable>
            </Card>

            <Card style={styles.formSection}>
              <Text style={styles.formLabel}>Trade</Text>
              <Pressable
                style={styles.pickerButton}
                onPress={() => setShowTradePicker(true)}
              >
                <Text style={styles.pickerButtonText}>
                  {filters.tradeId ? (MOCK_TRADE_CATEGORIES.flatMap(d => d.categories || []).flatMap(c => c.trades || []).find(t => t.id === filters.tradeId)?.title || 'All Trades') : 'All Trades'}
                </Text>
                <ChevronDown size={20} color={Colors.textSecondary} />
              </Pressable>
            </Card>

            <Card style={styles.formSection}>
              <Text style={styles.formLabel}>Building</Text>
              <Pressable
                style={styles.pickerButton}
                onPress={() => setShowBuildingPicker(true)}
              >
                <Text style={styles.pickerButtonText}>
                  {buildings.find(b => b.id === filters.buildingId)?.name || 'All Buildings'}
                </Text>
                <ChevronDown size={20} color={Colors.textSecondary} />
              </Pressable>
            </Card>

            {filters.buildingId && (
              <Card style={styles.formSection}>
                <Text style={styles.formLabel}>Floor</Text>
                <Pressable
                  style={styles.pickerButton}
                  onPress={() => setShowFloorPicker(true)}
                >
                  <Text style={styles.pickerButtonText}>
                    {selectedFloor?.name || 'All Floors'}
                  </Text>
                  <ChevronDown size={20} color={Colors.textSecondary} />
                </Pressable>
              </Card>
            )}
          </ScrollView>

          <View style={styles.modalFooter}>
            <Pressable
              style={[styles.modalButton, styles.clearButton]}
              onPress={handleClearFilters}
            >
              <Text style={styles.clearButtonText}>Clear All</Text>
            </Pressable>
            <Pressable
              style={[styles.modalButton, styles.applyButton]}
              onPress={handleApplyFilters}
            >
              <Text style={styles.applyButtonText}>Apply Filters</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal visible={showTypePicker} transparent animationType="fade" onRequestClose={() => setShowTypePicker(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setShowTypePicker(false)}>
          <View style={styles.pickerModal}>
            <Text style={styles.pickerTitle}>Select Report Type</Text>
            {[{ id: '', name: 'All Types' }, { id: 'progress', name: 'Progress' }, { id: 'defects', name: 'Defects' }, { id: 'design_issues', name: 'Design Issues' }, { id: 'safety', name: 'Safety' }].map(type => (
              <Pressable
                key={type.id}
                style={styles.pickerItem}
                onPress={() => {
                  setFilters(prev => ({ ...prev, type: type.id as ReportType | '' }));
                  setShowTypePicker(false);
                }}
              >
                <Text style={styles.pickerItemText}>{type.name}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>

      <Modal visible={showCompanyPicker} transparent animationType="fade" onRequestClose={() => setShowCompanyPicker(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setShowCompanyPicker(false)}>
          <View style={styles.pickerModal}>
            <Text style={styles.pickerTitle}>Select Company</Text>
            <ScrollView>
              <Pressable
                style={styles.pickerItem}
                onPress={() => {
                  setFilters(prev => ({ ...prev, companyId: '' }));
                  setShowCompanyPicker(false);
                }}
              >
                <Text style={styles.pickerItemText}>All Companies</Text>
              </Pressable>
              {MOCK_COMPANIES.map(company => (
                <Pressable
                  key={company.id}
                  style={styles.pickerItem}
                  onPress={() => {
                    setFilters(prev => ({ ...prev, companyId: company.id }));
                    setShowCompanyPicker(false);
                  }}
                >
                  <Text style={styles.pickerItemText}>{company.name}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>

      <Modal visible={showTradePicker} transparent animationType="fade" onRequestClose={() => setShowTradePicker(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setShowTradePicker(false)}>
          <View style={styles.pickerModal}>
            <Text style={styles.pickerTitle}>Select Trade</Text>
            <ScrollView>
              <Pressable
                style={styles.pickerItem}
                onPress={() => {
                  setFilters(prev => ({ ...prev, tradeId: '' }));
                  setShowTradePicker(false);
                }}
              >
                <Text style={styles.pickerItemText}>All Trades</Text>
              </Pressable>
              {MOCK_TRADE_CATEGORIES.map(division => (
                <View key={division.id}>
                  <Text style={styles.categoryHeader}>{division.title}</Text>
                  {division.categories && division.categories.map(category => (
                    <View key={category.id}>
                      {category.trades && category.trades.map((trade) => (
                        <Pressable
                          key={trade.id}
                          style={styles.pickerItem}
                          onPress={() => {
                            setFilters(prev => ({ ...prev, tradeId: trade.id }));
                            setShowTradePicker(false);
                          }}
                        >
                          <Text style={styles.pickerItemText}>{trade.title}</Text>
                        </Pressable>
                      ))}
                    </View>
                  ))}
                </View>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>

      <Modal visible={showBuildingPicker} transparent animationType="fade" onRequestClose={() => setShowBuildingPicker(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setShowBuildingPicker(false)}>
          <View style={styles.pickerModal}>
            <Text style={styles.pickerTitle}>Select Building</Text>
            <Pressable
              style={styles.pickerItem}
              onPress={() => {
                setFilters(prev => ({ ...prev, buildingId: '', floorId: '' }));
                setShowBuildingPicker(false);
              }}
            >
              <Text style={styles.pickerItemText}>All Buildings</Text>
            </Pressable>
            {buildings.map(building => (
              <Pressable
                key={building.id}
                style={styles.pickerItem}
                onPress={() => {
                  setFilters(prev => ({ ...prev, buildingId: building.id, floorId: '' }));
                  setShowBuildingPicker(false);
                }}
              >
                <Text style={styles.pickerItemText}>{building.name}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>

      <Modal visible={showFloorPicker} transparent animationType="fade" onRequestClose={() => setShowFloorPicker(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setShowFloorPicker(false)}>
          <View style={styles.pickerModal}>
            <Text style={styles.pickerTitle}>Select Floor</Text>
            <Pressable
              style={styles.pickerItem}
              onPress={() => {
                setFilters(prev => ({ ...prev, floorId: '' }));
                setShowFloorPicker(false);
              }}
            >
              <Text style={styles.pickerItemText}>All Floors</Text>
            </Pressable>
            {selectedBuilding?.floors.map(floor => (
              <Pressable
                key={floor.id}
                style={styles.pickerItem}
                onPress={() => {
                  setFilters(prev => ({ ...prev, floorId: floor.id }));
                  setShowFloorPicker(false);
                }}
              >
                <Text style={styles.pickerItemText}>{floor.name}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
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
    marginBottom: Spacing.xl,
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
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  metricCard: {
    flex: 1,
    minWidth: '45%',
    alignItems: 'center',
    padding: Spacing.lg,
  },
  metricIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  metricValue: {
    fontSize: 28,
    fontWeight: 'bold' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  metricLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  chartCard: {
    marginBottom: Spacing.xl,
  },
  chartHeader: {
    marginBottom: Spacing.lg,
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
  },
  chart: {
    gap: Spacing.md,
  },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  chartLabel: {
    fontSize: 14,
    color: Colors.textPrimary,
    width: 100,
  },
  barContainer: {
    flex: 1,
    height: 24,
    backgroundColor: Colors.muted,
    borderRadius: 4,
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    borderRadius: 4,
  },
  chartValue: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    width: 40,
    textAlign: 'right',
  },
  reportMatrixCard: {
    marginBottom: Spacing.xl,
  },
  reportMatrixHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  reportMatrixTitle: {
    fontSize: 20,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: radius.sm,
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.primary,
  },
  activeFilters: {
    marginBottom: Spacing.lg,
  },
  activeFiltersLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  filterTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  filterTag: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    backgroundColor: Colors.primary + '20',
    borderRadius: 12,
  },
  filterTagText: {
    fontSize: 12,
    color: Colors.primary,
    textTransform: 'capitalize' as const,
  },
  clearFiltersText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '600' as const,
  },
  summarySection: {
    marginBottom: Spacing.lg,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  summaryGrid: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
    padding: Spacing.md,
    backgroundColor: Colors.muted,
    borderRadius: radius.sm,
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: 'bold' as const,
    marginBottom: Spacing.xs,
  },
  summaryLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  exportButtons: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  exportButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: radius.sm,
    backgroundColor: Colors.surface,
  },
  exportButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.primary,
  },
  pieChartContainer: {
    paddingVertical: Spacing.lg,
  },
  pieChart: {
    gap: Spacing.md,
  },
  pieSegmentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  pieColorBox: {
    width: 20,
    height: 20,
    borderRadius: 4,
  },
  pieLabel: {
    flex: 1,
    fontSize: 14,
    color: Colors.textPrimary,
  },
  pieValue: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  tradeChartRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  stackedBarContainer: {
    flex: 1,
    height: 24,
    backgroundColor: Colors.muted,
    borderRadius: 4,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  stackedBar: {
    height: '100%',
  },
  legendContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    marginTop: Spacing.lg,
    paddingTop: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.outline,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  legendBox: {
    width: 16,
    height: 16,
    borderRadius: 3,
  },
  legendText: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  closeButton: {
    fontSize: 24,
    color: Colors.textPrimary,
  },
  modalContent: {
    flex: 1,
    padding: Spacing.lg,
  },
  formSection: {
    marginBottom: Spacing.lg,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  pickerButton: {
    height: 48,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: radius.sm,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.surface,
  },
  pickerButtonText: {
    fontSize: 14,
    color: Colors.textPrimary,
  },
  modalFooter: {
    flexDirection: 'row',
    gap: Spacing.md,
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.outline,
  },
  modalButton: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: radius.sm,
    alignItems: 'center',
  },
  clearButton: {
    backgroundColor: Colors.muted,
  },
  clearButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  applyButton: {
    backgroundColor: Colors.primary,
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.surface,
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
    maxHeight: '70%',
  },
  pickerTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  pickerItem: {
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  pickerItemText: {
    fontSize: 16,
    color: Colors.textPrimary,
  },
  categoryHeader: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textSecondary,
    paddingVertical: Spacing.sm,
    paddingTop: Spacing.md,
  },
  aiReportButton: {
    marginBottom: Spacing.xl,
    backgroundColor: Colors.primary,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  aiReportContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  aiReportIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  aiReportText: {
    flex: 1,
  },
  aiReportTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: Colors.surface,
    marginBottom: Spacing.xs,
  },
  aiReportSubtitle: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  loadingContainer: {
    padding: Spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
});
