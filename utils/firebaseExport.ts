import { firebaseService, CollectionName } from '@/services/firebase';
import databaseExport from '@/tmp/protrac_complete_database_export.json';

interface ExportProgress {
  collection: string;
  current: number;
  total: number;
  status: 'pending' | 'in_progress' | 'completed' | 'error';
  error?: string;
}

interface ExportResult {
  success: boolean;
  results: ExportProgress[];
  totalRecords: number;
  totalErrors: number;
}

export class FirebaseExporter {
  private progressCallbacks: ((progress: ExportProgress[]) => void)[] = [];

  onProgress(callback: (progress: ExportProgress[]) => void) {
    this.progressCallbacks.push(callback);
  }

  private notifyProgress(progress: ExportProgress[]) {
    this.progressCallbacks.forEach(callback => callback(progress));
  }

  async exportAllData(): Promise<ExportResult> {
    console.log('Starting complete database export to Firebase...');
    
    const progress: ExportProgress[] = [
      { collection: 'users', current: 0, total: 0, status: 'pending' },
      { collection: 'companies', current: 0, total: 0, status: 'pending' },
      { collection: 'projects', current: 0, total: 0, status: 'pending' },
      { collection: 'buildings', current: 0, total: 0, status: 'pending' },
      { collection: 'categories', current: 0, total: 0, status: 'pending' },
      { collection: 'trades', current: 0, total: 0, status: 'pending' },
      { collection: 'todos', current: 0, total: 0, status: 'pending' },
      { collection: 'defects', current: 0, total: 0, status: 'pending' },
      { collection: 'safetyReports', current: 0, total: 0, status: 'pending' },
      { collection: 'progressTracker', current: 0, total: 0, status: 'pending' },
    ];

    let totalRecords = 0;
    let totalErrors = 0;

    try {
      // Export Users
      const userIndex = progress.findIndex(p => p.collection === 'users');
      progress[userIndex].status = 'in_progress';
      progress[userIndex].total = databaseExport.users?.length || 0;
      this.notifyProgress([...progress]);

      if (databaseExport.users && databaseExport.users.length > 0) {
        console.log(`Exporting ${databaseExport.users.length} users...`);
        try {
          const imported = await firebaseService.bulkImport('users', databaseExport.users);
          progress[userIndex].current = imported;
          progress[userIndex].status = 'completed';
          totalRecords += imported;
          console.log(`✓ Exported ${imported} users`);
        } catch (error) {
          console.error('Error exporting users:', error);
          progress[userIndex].status = 'error';
          progress[userIndex].error = String(error);
          totalErrors++;
        }
      } else {
        progress[userIndex].status = 'completed';
      }
      this.notifyProgress([...progress]);

      // Export Companies
      const companyIndex = progress.findIndex(p => p.collection === 'companies');
      progress[companyIndex].status = 'in_progress';
      progress[companyIndex].total = databaseExport.companies?.length || 0;
      this.notifyProgress([...progress]);

      if (databaseExport.companies && databaseExport.companies.length > 0) {
        console.log(`Exporting ${databaseExport.companies.length} companies...`);
        try {
          const imported = await firebaseService.bulkImport('companies', databaseExport.companies);
          progress[companyIndex].current = imported;
          progress[companyIndex].status = 'completed';
          totalRecords += imported;
          console.log(`✓ Exported ${imported} companies`);
        } catch (error) {
          console.error('Error exporting companies:', error);
          progress[companyIndex].status = 'error';
          progress[companyIndex].error = String(error);
          totalErrors++;
        }
      } else {
        progress[companyIndex].status = 'completed';
      }
      this.notifyProgress([...progress]);

      // Export Projects
      const projectIndex = progress.findIndex(p => p.collection === 'projects');
      progress[projectIndex].status = 'in_progress';
      progress[projectIndex].total = databaseExport.projects?.length || 0;
      this.notifyProgress([...progress]);

      if (databaseExport.projects && databaseExport.projects.length > 0) {
        console.log(`Exporting ${databaseExport.projects.length} projects...`);
        try {
          const imported = await firebaseService.bulkImport('projects', databaseExport.projects);
          progress[projectIndex].current = imported;
          progress[projectIndex].status = 'completed';
          totalRecords += imported;
          console.log(`✓ Exported ${imported} projects`);
        } catch (error) {
          console.error('Error exporting projects:', error);
          progress[projectIndex].status = 'error';
          progress[projectIndex].error = String(error);
          totalErrors++;
        }
      } else {
        progress[projectIndex].status = 'completed';
      }
      this.notifyProgress([...progress]);

      // Export Buildings (including floors and rooms)
      const buildingIndex = progress.findIndex(p => p.collection === 'buildings');
      progress[buildingIndex].status = 'in_progress';
      progress[buildingIndex].total = databaseExport.buildings?.length || 0;
      this.notifyProgress([...progress]);

      if (databaseExport.buildings && databaseExport.buildings.length > 0) {
        console.log(`Exporting ${databaseExport.buildings.length} buildings...`);
        try {
          const imported = await firebaseService.bulkImport('buildings', databaseExport.buildings);
          progress[buildingIndex].current = imported;
          progress[buildingIndex].status = 'completed';
          totalRecords += imported;
          console.log(`✓ Exported ${imported} buildings`);
        } catch (error) {
          console.error('Error exporting buildings:', error);
          progress[buildingIndex].status = 'error';
          progress[buildingIndex].error = String(error);
          totalErrors++;
        }
      } else {
        progress[buildingIndex].status = 'completed';
      }
      this.notifyProgress([...progress]);

      // Export Trade Categories
      const categoryIndex = progress.findIndex(p => p.collection === 'categories');
      progress[categoryIndex].status = 'in_progress';
      progress[categoryIndex].total = databaseExport.tradeCategories?.length || 0;
      this.notifyProgress([...progress]);

      if (databaseExport.tradeCategories && databaseExport.tradeCategories.length > 0) {
        console.log(`Exporting ${databaseExport.tradeCategories.length} trade categories...`);
        try {
          const imported = await firebaseService.bulkImport('categories', databaseExport.tradeCategories);
          progress[categoryIndex].current = imported;
          progress[categoryIndex].status = 'completed';
          totalRecords += imported;
          console.log(`✓ Exported ${imported} trade categories`);
        } catch (error) {
          console.error('Error exporting trade categories:', error);
          progress[categoryIndex].status = 'error';
          progress[categoryIndex].error = String(error);
          totalErrors++;
        }
      } else {
        progress[categoryIndex].status = 'completed';
      }
      this.notifyProgress([...progress]);

      // Export Trades (flatten from categories)
      const tradeIndex = progress.findIndex(p => p.collection === 'trades');
      progress[tradeIndex].status = 'in_progress';
      
      const allTrades = databaseExport.tradeCategories?.flatMap(cat => 
        cat.trades?.map(trade => ({
          ...trade,
          categoryId: cat.id,
          categoryName: cat.name
        })) || []
      ) || [];
      
      progress[tradeIndex].total = allTrades.length;
      this.notifyProgress([...progress]);

      if (allTrades.length > 0) {
        console.log(`Exporting ${allTrades.length} trades...`);
        try {
          const imported = await firebaseService.bulkImport('trades', allTrades);
          progress[tradeIndex].current = imported;
          progress[tradeIndex].status = 'completed';
          totalRecords += imported;
          console.log(`✓ Exported ${imported} trades`);
        } catch (error) {
          console.error('Error exporting trades:', error);
          progress[tradeIndex].status = 'error';
          progress[tradeIndex].error = String(error);
          totalErrors++;
        }
      } else {
        progress[tradeIndex].status = 'completed';
      }
      this.notifyProgress([...progress]);

      // Export Todos
      const todoIndex = progress.findIndex(p => p.collection === 'todos');
      progress[todoIndex].status = 'in_progress';
      progress[todoIndex].total = databaseExport.todos?.length || 0;
      this.notifyProgress([...progress]);

      if (databaseExport.todos && databaseExport.todos.length > 0) {
        console.log(`Exporting ${databaseExport.todos.length} todos...`);
        try {
          const imported = await firebaseService.bulkImport('todos', databaseExport.todos);
          progress[todoIndex].current = imported;
          progress[todoIndex].status = 'completed';
          totalRecords += imported;
          console.log(`✓ Exported ${imported} todos`);
        } catch (error) {
          console.error('Error exporting todos:', error);
          progress[todoIndex].status = 'error';
          progress[todoIndex].error = String(error);
          totalErrors++;
        }
      } else {
        progress[todoIndex].status = 'completed';
      }
      this.notifyProgress([...progress]);

      // Export Defects
      const defectIndex = progress.findIndex(p => p.collection === 'defects');
      progress[defectIndex].status = 'in_progress';
      progress[defectIndex].total = databaseExport.defects?.length || 0;
      this.notifyProgress([...progress]);

      if (databaseExport.defects && databaseExport.defects.length > 0) {
        console.log(`Exporting ${databaseExport.defects.length} defects...`);
        try {
          const imported = await firebaseService.bulkImport('defects', databaseExport.defects);
          progress[defectIndex].current = imported;
          progress[defectIndex].status = 'completed';
          totalRecords += imported;
          console.log(`✓ Exported ${imported} defects`);
        } catch (error) {
          console.error('Error exporting defects:', error);
          progress[defectIndex].status = 'error';
          progress[defectIndex].error = String(error);
          totalErrors++;
        }
      } else {
        progress[defectIndex].status = 'completed';
      }
      this.notifyProgress([...progress]);

      // Export Safety Reports
      const safetyIndex = progress.findIndex(p => p.collection === 'safetyReports');
      progress[safetyIndex].status = 'in_progress';
      progress[safetyIndex].total = databaseExport.safetyReports?.length || 0;
      this.notifyProgress([...progress]);

      if (databaseExport.safetyReports && databaseExport.safetyReports.length > 0) {
        console.log(`Exporting ${databaseExport.safetyReports.length} safety reports...`);
        try {
          const imported = await firebaseService.bulkImport('safetyReports', databaseExport.safetyReports);
          progress[safetyIndex].current = imported;
          progress[safetyIndex].status = 'completed';
          totalRecords += imported;
          console.log(`✓ Exported ${imported} safety reports`);
        } catch (error) {
          console.error('Error exporting safety reports:', error);
          progress[safetyIndex].status = 'error';
          progress[safetyIndex].error = String(error);
          totalErrors++;
        }
      } else {
        progress[safetyIndex].status = 'completed';
      }
      this.notifyProgress([...progress]);

      // Export Progress Tracker (buildings already include room progress)
      const progressIndex = progress.findIndex(p => p.collection === 'progressTracker');
      progress[progressIndex].status = 'completed';
      progress[progressIndex].current = 0;
      progress[progressIndex].total = 0;
      this.notifyProgress([...progress]);

      console.log('✓ Database export completed successfully');
      console.log(`Total records exported: ${totalRecords}`);
      console.log(`Total errors: ${totalErrors}`);

      return {
        success: totalErrors === 0,
        results: progress,
        totalRecords,
        totalErrors
      };

    } catch (error) {
      console.error('Fatal error during export:', error);
      return {
        success: false,
        results: progress,
        totalRecords,
        totalErrors: totalErrors + 1
      };
    }
  }

  async exportCollection(collectionName: CollectionName, data: any[]): Promise<number> {
    console.log(`Exporting ${data.length} records to ${collectionName}...`);
    try {
      const imported = await firebaseService.bulkImport(collectionName, data);
      console.log(`✓ Exported ${imported} records to ${collectionName}`);
      return imported;
    } catch (error) {
      console.error(`Error exporting to ${collectionName}:`, error);
      throw error;
    }
  }

  async verifyExport(): Promise<{
    collection: string;
    localCount: number;
    firebaseCount: number;
    match: boolean;
  }[]> {
    console.log('Verifying export...');
    
    const verificationResults = [];

    const collections = [
      { name: 'users', localData: databaseExport.users },
      { name: 'companies', localData: databaseExport.companies },
      { name: 'projects', localData: databaseExport.projects },
      { name: 'buildings', localData: databaseExport.buildings },
      { name: 'todos', localData: databaseExport.todos },
      { name: 'defects', localData: databaseExport.defects },
      { name: 'safetyReports', localData: databaseExport.safetyReports },
    ];

    for (const collection of collections) {
      const localCount = collection.localData?.length || 0;
      const firebaseData = await firebaseService.getAll(collection.name as CollectionName);
      const firebaseCount = firebaseData.length;
      const match = localCount === firebaseCount;

      console.log(`${collection.name}: Local=${localCount}, Firebase=${firebaseCount}, Match=${match}`);
      
      verificationResults.push({
        collection: collection.name,
        localCount,
        firebaseCount,
        match
      });
    }

    return verificationResults;
  }
}

export const firebaseExporter = new FirebaseExporter();
