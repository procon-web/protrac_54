import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { ReportConfig, ReportData, ReportTemplate } from './reportGeneration';
import { translateContent, extractTranslatableFields, mergeTranslatedContent } from './contentTranslation';
import { LanguageCode } from '@/constants/languages';

export type PDFOptions = {
  orientation?: 'portrait' | 'landscape';
  includePageNumbers?: boolean;
  includeTableOfContents?: boolean;
  colorScheme?: 'default' | 'grayscale' | 'highContrast';
  fontSize?: 'small' | 'medium' | 'large';
};

const TEMPLATE_STYLES = {
  standard: {
    headerBg: '#1F6FEB',
    headerColor: '#FFFFFF',
    accentColor: '#1F6FEB',
    fontFamily: 'Helvetica, Arial, sans-serif',
  },
  detailed: {
    headerBg: '#2C3E50',
    headerColor: '#ECF0F1',
    accentColor: '#3498DB',
    fontFamily: 'Georgia, serif',
  },
  summary: {
    headerBg: '#27AE60',
    headerColor: '#FFFFFF',
    accentColor: '#27AE60',
    fontFamily: 'Arial, sans-serif',
  },
  executive: {
    headerBg: '#8E44AD',
    headerColor: '#FFFFFF',
    accentColor: '#9B59B6',
    fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif',
  },
};

const getStatusColor = (status: string): { bg: string; color: string } => {
  const statusLower = status?.toLowerCase() || '';
  if (statusLower.includes('open')) return { bg: '#fee', color: '#e74c3c' };
  if (statusLower.includes('progress')) return { bg: '#fef3e0', color: '#f39c12' };
  if (statusLower.includes('closed') || statusLower.includes('completed')) return { bg: '#e8f5e9', color: '#27ae60' };
  return { bg: '#f5f5f5', color: '#666' };
};

const getSeverityColor = (severity: string): { bg: string; color: string } => {
  const severityLower = severity?.toLowerCase() || '';
  if (severityLower.includes('high') || severityLower.includes('critical')) return { bg: '#fee', color: '#e74c3c' };
  if (severityLower.includes('medium') || severityLower.includes('major')) return { bg: '#fef3e0', color: '#f39c12' };
  return { bg: '#e3f2fd', color: '#3498db' };
};

const generateHeader = (
  data: ReportData,
  config: ReportConfig,
  template: ReportTemplate,
  userName?: string
): string => {
  const styles = TEMPLATE_STYLES[template];
  
  return `
    <div style="background: ${styles.headerBg}; color: ${styles.headerColor}; padding: 40px; margin: -40px -40px 30px -40px; border-radius: 0;">
      ${config.companyLogo ? `
        <div style="text-align: center; margin-bottom: 20px;">
          <img src="${config.companyLogo}" style="max-height: 80px; max-width: 250px;" alt="Company Logo" />
        </div>
      ` : ''}
      <h1 style="margin: 0; font-size: 32px; font-weight: 700; text-align: center; font-family: ${styles.fontFamily};">
        ${data.title}
      </h1>
      ${data.reportNumber ? `
        <p style="text-align: center; font-size: 18px; margin: 10px 0 0 0; opacity: 0.9;">
          ${data.reportNumber}
        </p>
      ` : ''}
      <div style="margin-top: 25px; padding-top: 20px; border-top: 1px solid rgba(255,255,255,0.2); display: flex; justify-content: space-between; font-size: 14px;">
        <div>
          <strong>Date:</strong> ${data.date}
        </div>
        ${data.projectName ? `<div><strong>Project:</strong> ${data.projectName}</div>` : ''}
        ${data.companyName ? `<div><strong>Company:</strong> ${data.companyName}</div>` : ''}
      </div>
    </div>
  `;
};

const generateSummaryCards = (data: ReportData, template: ReportTemplate): string => {
  if (!data.summary) return '';
  
  const styles = TEMPLATE_STYLES[template];
  
  return `
    <div style="margin: 30px 0; page-break-inside: avoid;">
      <h2 style="color: ${styles.accentColor}; font-size: 24px; margin-bottom: 20px; font-weight: 600; border-bottom: 2px solid ${styles.accentColor}; padding-bottom: 10px;">
        Summary Overview
      </h2>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 20px; margin-top: 25px;">
        <div style="background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%); color: white; padding: 25px; border-radius: 12px; text-align: center; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
          <div style="font-size: 48px; font-weight: 700; margin-bottom: 8px;">${data.summary.open}</div>
          <div style="font-size: 16px; opacity: 0.95; font-weight: 500;">Open Items</div>
        </div>
        <div style="background: linear-gradient(135deg, #f39c12 0%, #d68910 100%); color: white; padding: 25px; border-radius: 12px; text-align: center; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
          <div style="font-size: 48px; font-weight: 700; margin-bottom: 8px;">${data.summary.in_progress}</div>
          <div style="font-size: 16px; opacity: 0.95; font-weight: 500;">In Progress</div>
        </div>
        <div style="background: linear-gradient(135deg, #27ae60 0%, #229954 100%); color: white; padding: 25px; border-radius: 12px; text-align: center; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
          <div style="font-size: 48px; font-weight: 700; margin-bottom: 8px;">${data.summary.closed}</div>
          <div style="font-size: 16px; opacity: 0.95; font-weight: 500;">Closed</div>
        </div>
        ${data.summary.overdue ? `
          <div style="background: linear-gradient(135deg, #8b0000 0%, #6d0000 100%); color: white; padding: 25px; border-radius: 12px; text-align: center; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
            <div style="font-size: 48px; font-weight: 700; margin-bottom: 8px;">${data.summary.overdue}</div>
            <div style="font-size: 16px; opacity: 0.95; font-weight: 500;">Overdue</div>
          </div>
        ` : ''}
        <div style="background: linear-gradient(135deg, #3498db 0%, #2980b9 100%); color: white; padding: 25px; border-radius: 12px; text-align: center; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
          <div style="font-size: 48px; font-weight: 700; margin-bottom: 8px;">${data.summary.total}</div>
          <div style="font-size: 16px; opacity: 0.95; font-weight: 500;">Total Items</div>
        </div>
      </div>
    </div>
  `;
};

const formatExecutiveSummary = (description: string, styles: any): string => {
  const sections = description.split(/##\s+/g).filter(s => s.trim());
  
  return sections.map(section => {
    const lines = section.trim().split('\n');
    const title = lines[0].trim();
    const content = lines.slice(1).join('\n').trim();
    
    const formattedContent = content
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/^- (.+)$/gm, '<li style="margin: 8px 0; line-height: 1.6;">$1</li>')
      .replace(/(<li[^>]*>.*<\/li>)/s, '<ul style="margin: 12px 0; padding-left: 20px; list-style-type: disc;">$1</ul>');
    
    return `
      <div style="margin: 30px 0; page-break-inside: avoid;">
        <h3 style="
          color: ${styles.accentColor}; 
          font-size: 18px; 
          font-weight: 700; 
          margin-bottom: 16px;
          padding-bottom: 8px;
          border-bottom: 2px solid ${styles.accentColor};
        ">
          ${title}
        </h3>
        <div style="
          font-size: 15px; 
          line-height: 1.7; 
          color: #34495e;
          padding-left: 8px;
        ">
          ${formattedContent}
        </div>
      </div>
    `;
  }).join('');
};

const generateProgressChart = (progressData: any): string => {
  if (!progressData) return '';
  
  const { overallProgress = 0, buildings = [] } = progressData;
  
  const maxWidth = 100;
  const progressWidth = (overallProgress / 100) * maxWidth;
  
  return `
    <div style="margin: 25px 0; padding: 25px; background: #f8f9fa; border-radius: 10px; border-left: 4px solid #3498db;">
      <h4 style="margin: 0 0 20px 0; font-size: 16px; font-weight: 600; color: #2c3e50;">Overall Progress</h4>
      <div style="position: relative; height: 40px; background: #e9ecef; border-radius: 20px; overflow: hidden; margin-bottom: 10px;">
        <div style="
          position: absolute;
          left: 0;
          top: 0;
          height: 100%;
          width: ${progressWidth}%;
          background: linear-gradient(90deg, #3498db 0%, #2ecc71 100%);
          border-radius: 20px;
          transition: width 0.5s ease;
        "></div>
        <div style="
          position: absolute;
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 18px;
          color: ${overallProgress > 50 ? '#fff' : '#2c3e50'};
          text-shadow: ${overallProgress > 50 ? '0 1px 2px rgba(0,0,0,0.2)' : 'none'};
        ">
          ${overallProgress.toFixed(1)}%
        </div>
      </div>
      ${buildings.length > 0 ? `
        <div style="margin-top: 20px;">
          <h5 style="margin: 0 0 12px 0; font-size: 14px; font-weight: 600; color: #5a6c7d;">Building Breakdown</h5>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px;">
            ${buildings.slice(0, 6).map((b: any) => `
              <div style="padding: 12px; background: white; border-radius: 8px; border: 1px solid #dee2e6;">
                <div style="font-size: 13px; font-weight: 600; color: #2c3e50; margin-bottom: 8px;">${b.name}</div>
                <div style="display: flex; align-items: center; gap: 8px;">
                  <div style="flex: 1; height: 8px; background: #e9ecef; border-radius: 4px; overflow: hidden;">
                    <div style="height: 100%; width: ${b.progress}%; background: #3498db; border-radius: 4px;"></div>
                  </div>
                  <span style="font-size: 12px; font-weight: 600; color: #7f8c8d;">${b.progress.toFixed(0)}%</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    </div>
  `;
};

const generateScheduleChart = (scheduleData: any): string => {
  if (!scheduleData) return '';
  
  const { completedTasks = 0, totalTasks = 1, onTimeTasks = 0, delayedTasks = 0 } = scheduleData;
  const completionRate = ((completedTasks / totalTasks) * 100).toFixed(0);
  
  return `
    <div style="margin: 25px 0; padding: 25px; background: #f8f9fa; border-radius: 10px; border-left: 4px solid #f39c12;">
      <h4 style="margin: 0 0 20px 0; font-size: 16px; font-weight: 600; color: #2c3e50;">Schedule Performance</h4>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 15px;">
        <div style="text-align: center; padding: 20px; background: white; border-radius: 8px; border: 2px solid #2ecc71;">
          <div style="font-size: 36px; font-weight: 700; color: #2ecc71; margin-bottom: 5px;">${completedTasks}</div>
          <div style="font-size: 13px; color: #7f8c8d;">Completed</div>
        </div>
        <div style="text-align: center; padding: 20px; background: white; border-radius: 8px; border: 2px solid #3498db;">
          <div style="font-size: 36px; font-weight: 700; color: #3498db; margin-bottom: 5px;">${onTimeTasks}</div>
          <div style="font-size: 13px; color: #7f8c8d;">On Track</div>
        </div>
        <div style="text-align: center; padding: 20px; background: white; border-radius: 8px; border: 2px solid #e74c3c;">
          <div style="font-size: 36px; font-weight: 700; color: #e74c3c; margin-bottom: 5px;">${delayedTasks}</div>
          <div style="font-size: 13px; color: #7f8c8d;">Delayed</div>
        </div>
        <div style="text-align: center; padding: 20px; background: white; border-radius: 8px; border: 2px solid #9b59b6;">
          <div style="font-size: 36px; font-weight: 700; color: #9b59b6; margin-bottom: 5px;">${completionRate}%</div>
          <div style="font-size: 13px; color: #7f8c8d;">Complete</div>
        </div>
      </div>
    </div>
  `;
};

const generateDetailedItems = (
  data: ReportData,
  config: ReportConfig,
  template: ReportTemplate
): string => {
  const styles = TEMPLATE_STYLES[template];
  
  if (template === 'summary') {
    return `
      <div style="margin: 30px 0; page-break-inside: avoid;">
        <h2 style="color: ${styles.accentColor}; font-size: 24px; margin-bottom: 15px; font-weight: 600;">
          Items Summary
        </h2>
        <p style="font-size: 16px; color: #666; padding: 20px; background: #f8f9fa; border-radius: 8px; border-left: 4px solid ${styles.accentColor};">
          This report contains <strong>${data.items.length}</strong> items. For detailed information, please refer to the individual item reports or contact the project manager.
        </p>
      </div>
    `;
  }

  return `
    <div style="margin: 30px 0;">
      <h2 style="color: ${styles.accentColor}; font-size: 24px; margin-bottom: 20px; font-weight: 600; border-bottom: 2px solid ${styles.accentColor}; padding-bottom: 10px;">
        Detailed Report (${data.items.length} Sections)
      </h2>
      ${data.items.map((item, index) => {
        const isExecutiveSummary = item.type === 'summary' || item.title === 'Executive Summary';
        const isProgress = item.type === 'progress';
        const isSchedule = item.type === 'schedule';
        const statusColors = getStatusColor(item.status);
        const severityColors = getSeverityColor(item.severity || item.priority);
        
        return `
          <div style="margin: 25px 0; padding: ${isExecutiveSummary ? '35px' : '25px'}; border: 1px solid #e0e0e0; border-radius: 10px; background: ${isExecutiveSummary ? '#fefefe' : '#fff'}; box-shadow: 0 2px 4px rgba(0,0,0,0.05); page-break-inside: avoid;">
            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: ${isExecutiveSummary ? '25px' : '15px'}; flex-wrap: wrap; gap: 10px;">
              <div style="flex: 1; min-width: 200px;">
                <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 8px;">
                  <span style="background: ${styles.accentColor}; color: white; padding: 6px 16px; border-radius: 20px; font-size: 16px; font-weight: 700;">
                    #${index + 1}
                  </span>
                  <h3 style="margin: 0; font-size: ${isExecutiveSummary ? '26px' : '20px'}; color: #2c3e50; font-weight: ${isExecutiveSummary ? '700' : '600'}; flex: 1;">
                    ${item.title || 'Untitled Item'}
                  </h3>
                </div>
                ${item.reportNumber || item.rfiNumber ? `
                  <p style="margin: 0; font-size: 13px; color: #95a5a6; font-family: monospace;">
                    ${item.reportNumber || item.rfiNumber}
                  </p>
                ` : ''}
              </div>
              <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                ${item.status ? `
                  <span style="padding: 6px 14px; border-radius: 6px; font-size: 13px; font-weight: 600; background: ${statusColors.bg}; color: ${statusColors.color}; white-space: nowrap;">
                    ${item.status.toUpperCase()}
                  </span>
                ` : ''}
                ${item.severity || item.priority ? `
                  <span style="padding: 6px 14px; border-radius: 6px; font-size: 13px; font-weight: 600; background: ${severityColors.bg}; color: ${severityColors.color}; white-space: nowrap;">
                    ${(item.severity || item.priority).toUpperCase()}
                  </span>
                ` : ''}
              </div>
            </div>
            
            ${item.description ? `
              ${isExecutiveSummary ? formatExecutiveSummary(item.description, styles) : `
              <div style="margin: 15px 0; padding: 15px; background: #f8f9fa; border-radius: 6px; border-left: 3px solid ${styles.accentColor};">
                <p style="margin: 0; font-size: 15px; line-height: 1.6; color: #2c3e50; white-space: pre-wrap;">
                  ${item.description}
                </p>
              </div>
              `}
            ` : ''}
            
            ${isProgress && item.data ? generateProgressChart(item.data) : ''}
            ${isSchedule && item.data ? generateScheduleChart(item.data) : ''}
            
            <div style="margin-top: 20px; display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 15px; font-size: 14px;">
              ${item.location ? `
                <div style="padding: 10px; background: #ecf0f1; border-radius: 6px;">
                  <strong style="color: #7f8c8d; font-size: 12px; text-transform: uppercase;">Location</strong>
                  <div style="color: #2c3e50; margin-top: 4px;">${item.location}</div>
                </div>
              ` : ''}
              ${item.assignedTo ? `
                <div style="padding: 10px; background: #ecf0f1; border-radius: 6px;">
                  <strong style="color: #7f8c8d; font-size: 12px; text-transform: uppercase;">Assigned To</strong>
                  <div style="color: #2c3e50; margin-top: 4px;">${item.assignedTo}</div>
                </div>
              ` : ''}
              ${item.dueDate ? `
                <div style="padding: 10px; background: #ecf0f1; border-radius: 6px;">
                  <strong style="color: #7f8c8d; font-size: 12px; text-transform: uppercase;">Due Date</strong>
                  <div style="color: #2c3e50; margin-top: 4px;">${item.dueDate}</div>
                </div>
              ` : ''}
              ${item.trade || item.discipline ? `
                <div style="padding: 10px; background: #ecf0f1; border-radius: 6px;">
                  <strong style="color: #7f8c8d; font-size: 12px; text-transform: uppercase;">Category</strong>
                  <div style="color: #2c3e50; margin-top: 4px;">${item.trade || item.discipline}</div>
                </div>
              ` : ''}
            </div>
            
            ${config.includePhotos && item.photos && item.photos.length > 0 ? `
              <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #ecf0f1;">
                <strong style="color: #2c3e50; font-size: 15px; display: block; margin-bottom: 12px;">
                  📷 Photos (${item.photos.length})
                </strong>
                <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 12px;">
                  ${item.photos.map((photo: string, photoIndex: number) => `
                    <div style="position: relative; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                      <img 
                        src="${photo}" 
                        style="width: 100%; height: 180px; object-fit: cover; display: block;" 
                        alt="Photo ${photoIndex + 1}"
                      />
                      <div style="position: absolute; bottom: 0; left: 0; right: 0; background: rgba(0,0,0,0.6); color: white; padding: 6px; text-align: center; font-size: 12px;">
                        Photo ${photoIndex + 1}
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : ''}
            
            ${config.includeComments && item.responses && item.responses.length > 0 ? `
              <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #ecf0f1;">
                <strong style="color: #2c3e50; font-size: 15px; display: block; margin-bottom: 12px;">
                  💬 Comments (${item.responses.length})
                </strong>
                ${item.responses.map((response: any) => `
                  <div style="margin: 12px 0; padding: 15px; background: #f8f9fa; border-radius: 8px; border-left: 3px solid ${styles.accentColor};">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                      <strong style="font-size: 14px; color: #2c3e50;">${response.user}</strong>
                      <span style="font-size: 12px; color: #95a5a6;">${response.timestamp}</span>
                    </div>
                    <p style="margin: 0; font-size: 14px; line-height: 1.5; color: #5a6c7d;">
                      ${response.message}
                    </p>
                  </div>
                `).join('')}
              </div>
            ` : ''}
          </div>
        `;
      }).join('')}
    </div>
  `;
};

const generateFooter = (data: ReportData, userName?: string): string => {
  const currentDate = new Date();
  const formattedDate = currentDate.toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
  const formattedTime = currentDate.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
  const userInfo = userName || data.metadata?.generatedBy || 'Unknown User';

  return `
    <div style="margin-top: 60px; padding: 25px 0; border-top: 2px solid #e0e0e0; font-family: Garamond, 'Times New Roman', serif; font-size: 8pt; color: #666;">
      <div style="display: flex; justify-content: space-between; align-items: flex-end;">
        <div>
          <div style="font-weight: 600; margin-bottom: 4px; font-size: 9pt;">Created by ProTrac</div>
          <div style="font-size: 7pt; line-height: 1.4;">
            <div>${formattedDate} at ${formattedTime}</div>
            <div>Generated by: ${userInfo}</div>
          </div>
        </div>
        <div style="text-align: right; font-size: 7pt; color: #999;">
          <div>Document ID: ${data.reportNumber || 'N/A'}</div>
          <div>Page generated on demand</div>
        </div>
      </div>
    </div>
  `;
};

const generateWatermark = (text: string): string => {
  return `
    <div style="
      position: fixed; 
      top: 50%; 
      left: 50%; 
      transform: translate(-50%, -50%) rotate(-45deg); 
      font-size: 120px; 
      color: rgba(0,0,0,0.03); 
      z-index: -1; 
      pointer-events: none;
      font-weight: 700;
      white-space: nowrap;
      user-select: none;
    ">
      ${text}
    </div>
  `;
};

export const generatePDFHTML = (
  data: ReportData,
  config: ReportConfig,
  userName?: string,
  options: PDFOptions = {}
): string => {
  const template = config.template || 'standard';
  const styles = TEMPLATE_STYLES[template];
  
  const fontSize = options.fontSize === 'small' ? '12px' : 
                   options.fontSize === 'large' ? '16px' : '14px';

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${data.title}</title>
      <style>
        * { box-sizing: border-box; }
        
        body {
          font-family: ${styles.fontFamily};
          max-width: ${config.orientation === 'landscape' ? '1200px' : '900px'};
          margin: 0 auto;
          padding: 40px;
          color: #2c3e50;
          line-height: 1.6;
          font-size: ${fontSize};
          background: #ffffff;
        }
        
        @media print {
          body { 
            padding: 30px;
            max-width: 100%;
          }
          .page-break { 
            page-break-before: always; 
          }
          @page {
            margin: 20mm;
            ${options.orientation === 'landscape' ? 'size: landscape;' : ''}
          }
        }
        
        h1, h2, h3 { 
          page-break-after: avoid;
        }
        
        table { 
          page-break-inside: auto;
        }
        
        tr { 
          page-break-inside: avoid; 
          page-break-after: auto;
        }
      </style>
    </head>
    <body>
      ${config.watermark ? generateWatermark(data.companyName || 'DRAFT') : ''}
      ${generateHeader(data, config, template, userName)}
      ${generateSummaryCards(data, template)}
      ${generateDetailedItems(data, config, template)}
      ${data.metadata ? `
        <div style="margin-top: 40px; padding: 20px; background: #f8f9fa; border-radius: 8px; border-left: 4px solid ${styles.accentColor}; page-break-inside: avoid;">
          <h3 style="margin-top: 0; color: ${styles.accentColor}; font-size: 18px;">Report Metadata</h3>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 15px; font-size: 14px;">
            <div><strong>Generated By:</strong> ${data.metadata.generatedBy}</div>
            <div><strong>Generated At:</strong> ${data.metadata.generatedAt}</div>
            ${data.metadata.location ? `<div><strong>Location:</strong> ${data.metadata.location}</div>` : ''}
          </div>
          ${data.metadata.notes ? `
            <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid #dee2e6;">
              <strong>Notes:</strong>
              <p style="margin: 8px 0 0 0; color: #5a6c7d;">${data.metadata.notes}</p>
            </div>
          ` : ''}
        </div>
      ` : ''}
      ${generateFooter(data, userName)}
    </body>
    </html>
  `;
};

export const generateAndSharePDF = async (
  data: ReportData,
  config: ReportConfig,
  userName?: string,
  options: PDFOptions = {},
  targetLanguage?: LanguageCode
): Promise<void> => {
  try {
    console.log('Generating PDF report...', { template: config.template, format: config.format });

    let translatedData = data;
    
    if (targetLanguage && targetLanguage !== 'en') {
      console.log(`Translating report to ${targetLanguage}...`);
      
      const titleContent = await translateContent({ title: data.title }, targetLanguage);
      translatedData = {
        ...data,
        title: titleContent.title || data.title,
        items: await Promise.all(
          data.items.map(async (item) => {
            const translatableFields = extractTranslatableFields(item, [
              'title', 
              'description', 
              'status', 
              'severity',
              'priority',
              'location',
              'assignedTo'
            ]);
            const translated = await translateContent(translatableFields, targetLanguage);
            return mergeTranslatedContent(item, translated);
          })
        ),
      };
    }

    const html = generatePDFHTML(translatedData, config, userName, options);

    if (Platform.OS === 'web') {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(html);
        printWindow.document.close();
        setTimeout(() => {
          printWindow.print();
        }, 250);
      }
      return;
    }

    const { uri } = await Print.printToFileAsync({ html });
    console.log('PDF generated:', uri);

    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        dialogTitle: 'Share Report',
        UTI: 'com.adobe.pdf',
      });
    } else {
      console.warn('Sharing not available on this platform');
    }
  } catch (error) {
    console.error('PDF generation error:', error);
    throw new Error('Failed to generate PDF. Please try again.');
  }
};

export const printReport = async (
  data: ReportData,
  config: ReportConfig,
  userName?: string,
  options: PDFOptions = {}
): Promise<void> => {
  try {
    const html = generatePDFHTML(data, config, userName, options);

    if (Platform.OS === 'web') {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(html);
        printWindow.document.close();
        setTimeout(() => {
          printWindow.print();
        }, 250);
      }
      return;
    }

    await Print.printAsync({ html });
  } catch (error) {
    console.error('Print error:', error);
    throw new Error('Failed to print report. Please try again.');
  }
};
