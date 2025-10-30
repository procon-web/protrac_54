import { Platform, Share } from 'react-native';
import * as FileSystem from 'expo-file-system';

export type ExportFormat = 'csv' | 'json';

export async function exportToCSV(data: any[], filename: string): Promise<void> {
  if (!data || data.length === 0) {
    throw new Error('No data to export');
  }

  const headers = Object.keys(data[0]);
  const csvRows = [
    headers.join(','),
    ...data.map(row =>
      headers.map(header => {
        const value = row[header];
        const stringValue = value === null || value === undefined ? '' : String(value);
        return `"${stringValue.replace(/"/g, '""')}"`;
      }).join(',')
    )
  ];

  const csv = csvRows.join('\n');
  
  if (Platform.OS === 'web') {
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  } else {
    const fileUri = FileSystem.documentDirectory + filename;
    await FileSystem.writeAsStringAsync(fileUri, csv, {
      encoding: FileSystem.EncodingType.UTF8
    });
    
    await Share.share({
      url: fileUri,
      message: `Export: ${filename}`,
    });
  }
}

export async function exportToJSON(data: any[], filename: string): Promise<void> {
  if (!data || data.length === 0) {
    throw new Error('No data to export');
  }

  const json = JSON.stringify(data, null, 2);
  
  if (Platform.OS === 'web') {
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  } else {
    const fileUri = FileSystem.documentDirectory + filename;
    await FileSystem.writeAsStringAsync(fileUri, json, {
      encoding: FileSystem.EncodingType.UTF8
    });
    
    await Share.share({
      url: fileUri,
      message: `Export: ${filename}`,
    });
  }
}

export function formatDataForExport(items: any[], type: 'dailyReport' | 'defect' | 'progress'): any[] {
  switch (type) {
    case 'dailyReport':
      return items.map(item => ({
        Date: item.date,
        Building: item.buildingName,
        Weather: item.weather,
        'Reported By': item.reportedByName,
        Company: item.reportedByCompany,
        'Items Count': item.items?.length || 0,
      }));
    
    case 'defect':
      return items.map(item => ({
        Title: item.title,
        Location: item.location,
        Status: item.status,
        Severity: item.severity,
        'Assigned To': item.assignedTo,
        'Due Date': item.dueDate,
        'Created At': item.createdAt,
      }));
    
    case 'progress':
      return items.map(item => ({
        Room: item.roomName,
        Building: item.buildingName,
        Floor: item.floorName,
        'Progress %': item.progress,
        Status: item.status,
      }));
    
    default:
      return items;
  }
}
