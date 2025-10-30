import { generateText, generateObject } from '@rork/toolkit-sdk';
import { z } from 'zod';

export type ProgressData = {
  buildingName: string;
  floorName: string;
  roomName: string;
  trades: {
    name: string;
    progress: number;
    isNA: boolean;
  }[];
  totalProgress: number;
};

export type ScheduleTask = {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  progress: number;
  status: 'completed' | 'in_progress' | 'pending' | 'delayed';
  assignedTo?: string;
  dependencies?: string[];
};

const AnalysisResultSchema = z.object({
  insights: z.array(z.object({
    category: z.enum(['risk', 'opportunity', 'recommendation', 'observation']),
    title: z.string(),
    description: z.string(),
    priority: z.enum(['low', 'medium', 'high', 'critical']),
    affectedAreas: z.array(z.string()).optional(),
  })),
  summary: z.string(),
  overallScore: z.number().min(0).max(100),
  projectedCompletion: z.string().optional(),
});

export type AnalysisResult = z.infer<typeof AnalysisResultSchema>;

export async function analyzeScheduleProgress(
  tasks: ScheduleTask[],
  progressData: ProgressData[]
): Promise<AnalysisResult> {
  console.log('Analyzing schedule with', tasks.length, 'tasks and', progressData.length, 'progress items');

  const tasksText = tasks.map(t => 
    `${t.title}: ${t.progress}% complete, Status: ${t.status}, Due: ${t.endDate}`
  ).join('\n');

  const progressText = progressData.map(p => 
    `${p.buildingName} - ${p.floorName} - ${p.roomName}: ${p.totalProgress}% (${p.trades.map(t => `${t.name}: ${t.progress}%`).join(', ')})`
  ).join('\n');

  const prompt = `You are a construction project management AI analyzing project data.

SCHEDULE TASKS:
${tasksText}

ACTUAL PROGRESS:
${progressText}

Analyze the project status and provide:
1. Key risks and delays
2. Opportunities for acceleration
3. Specific recommendations
4. General observations

Consider:
- Tasks that are delayed vs schedule
- Progress variance between trades
- Potential bottlenecks
- Resource allocation issues
- Critical path impacts

Provide actionable insights with priority levels.`;

  try {
    const analysis = await generateObject({
      messages: [{ role: 'user', content: prompt }],
      schema: AnalysisResultSchema,
    });

    console.log('AI Analysis complete:', analysis);
    return analysis;
  } catch (error) {
    console.error('AI Analysis error:', error);
    
    return {
      insights: [
        {
          category: 'observation',
          title: 'Analysis Not Available',
          description: 'Unable to perform AI analysis at this time. Please review schedule and progress manually.',
          priority: 'medium',
        },
      ],
      summary: 'AI analysis is temporarily unavailable.',
      overallScore: 50,
    };
  }
}

export async function analyzeCriticalPath(tasks: ScheduleTask[]): Promise<{
  criticalTasks: string[];
  estimatedCompletion: string;
  bottlenecks: { task: string; reason: string }[];
  recommendations: string[];
}> {
  
  const prompt = `Analyze this construction project schedule and identify the critical path:

TASKS:
${tasks.map(t => `
ID: ${t.id}
Title: ${t.title}
Progress: ${t.progress}%
Status: ${t.status}
Start: ${t.startDate}
End: ${t.endDate}
Dependencies: ${t.dependencies?.join(', ') || 'None'}
`).join('\n')}

Identify:
1. Critical path tasks (longest sequence determining project duration)
2. Current bottlenecks and delays
3. Estimated realistic completion date
4. Specific recommendations to accelerate delivery

Return analysis in JSON format.`;

  try {
    const result = await generateObject({
      messages: [{ role: 'user', content: prompt }],
      schema: z.object({
        criticalTasks: z.array(z.string()),
        estimatedCompletion: z.string(),
        bottlenecks: z.array(z.object({
          task: z.string(),
          reason: z.string(),
        })),
        recommendations: z.array(z.string()),
      }),
    });

    return result;
  } catch (error) {
    console.error('Critical path analysis error:', error);
    return {
      criticalTasks: [],
      estimatedCompletion: 'Unknown',
      bottlenecks: [],
      recommendations: ['Unable to analyze critical path at this time'],
    };
  }
}

export async function generateProgressReport(
  progressData: ProgressData[],
  period: string = 'weekly'
): Promise<string> {
  const avgProgress = progressData.reduce((sum, p) => sum + p.totalProgress, 0) / progressData.length;
  
  const byTrade = progressData.reduce((acc, p) => {
    p.trades.forEach(t => {
      if (!t.isNA) {
        if (!acc[t.name]) acc[t.name] = [];
        acc[t.name].push(t.progress);
      }
    });
    return acc;
  }, {} as Record<string, number[]>);

  const tradeAvgs = Object.entries(byTrade).map(([name, values]) => ({
    name,
    avg: values.reduce((sum, v) => sum + v, 0) / values.length,
  }));

  const prompt = `Generate a ${period} construction progress report based on this data:

OVERALL PROGRESS: ${avgProgress.toFixed(1)}%
TOTAL LOCATIONS: ${progressData.length}

TRADE BREAKDOWN:
${tradeAvgs.map(t => `${t.name}: ${t.avg.toFixed(1)}%`).join('\n')}

Create a professional executive summary including:
1. Overall progress status
2. Trade performance highlights
3. Areas of concern
4. Key achievements
5. Next period focus

Write in clear, professional construction management language.`;

  try {
    const report = await generateText({
      messages: [{ role: 'user', content: prompt }],
    });

    return report;
  } catch (error) {
    console.error('Report generation error:', error);
    return `Progress Report - ${period}\n\nOverall Progress: ${avgProgress.toFixed(1)}%\nTotal Locations: ${progressData.length}\n\nDetailed analysis unavailable.`;
  }
}

export async function predictDelays(tasks: ScheduleTask[]): Promise<{
  taskId: string;
  taskTitle: string;
  currentProgress: number;
  expectedProgress: number;
  daysUntilDue: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  recommendation: string;
}[]> {
  const now = new Date();
  const tasksWithRisk = tasks.map(t => {
    const endDate = new Date(t.endDate);
    const startDate = new Date(t.startDate);
    const totalDuration = (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24);
    const elapsed = (now.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24);
    const expectedProgress = Math.min(100, (elapsed / totalDuration) * 100);
    const daysUntilDue = Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    return {
      ...t,
      expectedProgress,
      daysUntilDue,
      progressDelta: t.progress - expectedProgress,
    };
  });

  const atRiskTasks = tasksWithRisk.filter(t => 
    t.progressDelta < -10 && t.daysUntilDue > 0 && t.status !== 'completed'
  );

  if (atRiskTasks.length === 0) {
    return [];
  }

  const prompt = `Analyze these at-risk construction tasks and provide specific recommendations:

${atRiskTasks.map(t => `
Task: ${t.title}
Current Progress: ${t.progress}%
Expected Progress: ${t.expectedProgress.toFixed(1)}%
Behind Schedule: ${Math.abs(t.progressDelta).toFixed(1)}%
Days Until Due: ${t.daysUntilDue}
Status: ${t.status}
`).join('\n')}

For each task, provide:
1. Risk level assessment (low/medium/high/critical)
2. Specific recommendation to get back on track
3. Consider available days and progress gap

Return as JSON array matching the structure needed.`;

  try {
    const predictions = await generateObject({
      messages: [{ role: 'user', content: prompt }],
      schema: z.array(z.object({
        taskId: z.string(),
        taskTitle: z.string(),
        currentProgress: z.number(),
        expectedProgress: z.number(),
        daysUntilDue: z.number(),
        riskLevel: z.enum(['low', 'medium', 'high', 'critical']),
        recommendation: z.string(),
      })),
    });

    return predictions;
  } catch (error) {
    console.error('Delay prediction error:', error);
    
    return atRiskTasks.map(t => ({
      taskId: t.id,
      taskTitle: t.title,
      currentProgress: t.progress,
      expectedProgress: t.expectedProgress,
      daysUntilDue: t.daysUntilDue,
      riskLevel: t.progressDelta < -30 ? 'critical' : t.progressDelta < -20 ? 'high' : 'medium',
      recommendation: `Task is ${Math.abs(t.progressDelta).toFixed(1)}% behind schedule. Immediate attention required.`,
    }));
  }
}

export async function optimizeResourceAllocation(
  tasks: ScheduleTask[],
  resources: { name: string; role: string; availability: number }[]
): Promise<{
  task: string;
  recommendedResources: string[];
  reasoning: string;
}[]> {
  const urgentTasks = tasks
    .filter(t => t.status !== 'completed')
    .sort((a, b) => {
      const aDue = new Date(a.endDate).getTime();
      const bDue = new Date(b.endDate).getTime();
      return aDue - bDue;
    })
    .slice(0, 10);

  const prompt = `You are a construction resource allocation optimizer. Analyze these tasks and resources:

URGENT TASKS:
${urgentTasks.map(t => `${t.title} (${t.progress}% complete, due: ${t.endDate}, assigned: ${t.assignedTo || 'unassigned'})`).join('\n')}

AVAILABLE RESOURCES:
${resources.map(r => `${r.name} - ${r.role} (${r.availability}% available)`).join('\n')}

Recommend optimal resource allocation considering:
1. Task urgency and progress
2. Resource availability and skills
3. Dependencies and sequencing
4. Workload balancing

Provide specific assignments with reasoning.`;

  try {
    const allocation = await generateObject({
      messages: [{ role: 'user', content: prompt }],
      schema: z.array(z.object({
        task: z.string(),
        recommendedResources: z.array(z.string()),
        reasoning: z.string(),
      })),
    });

    return allocation;
  } catch (error) {
    console.error('Resource optimization error:', error);
    return [];
  }
}
