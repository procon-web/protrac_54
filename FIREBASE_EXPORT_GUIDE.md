# Firebase Database Export Guide

This guide explains how to export the entire ProTrac database to Firebase Firestore.

## Overview

The Firebase Export feature allows you to bulk export all database collections from your local database to Firebase Firestore in one operation. This is useful for:

- **Initial Setup**: Migrating existing data to Firebase when first setting up the cloud infrastructure
- **Backup**: Creating a cloud backup of all your data
- **Data Migration**: Moving data between environments
- **Disaster Recovery**: Restoring data from a local export

## Prerequisites

Before using the export feature, ensure:

1. **Firebase Configuration**: Your `.env` file has valid Firebase credentials
   ```
   EXPO_PUBLIC_FIREBASE_API_KEY=your-api-key
   EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your-auth-domain
   EXPO_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
   EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your-storage-bucket
   EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
   EXPO_PUBLIC_FIREBASE_APP_ID=your-app-id
   ```

2. **Firebase Firestore**: Your Firebase project has Firestore enabled

3. **User Permissions**: You're logged in as a superuser

## How to Export

### Method 1: Using the Database Manager (Recommended)

1. Log in as a superuser
2. Navigate to **Settings** → **Database Manager**
3. Click the **"Export All to Firebase"** button at the bottom of the screen
4. You'll be redirected to the Firebase Export screen

### Method 2: Direct Navigation

1. Navigate directly to `/firebase-export` route
2. The export screen will open

## Export Process

Once on the Firebase Export screen:

1. **Review Information**: Check the information card explaining what will be exported
2. **Start Export**: Click the **"Start Export"** button
3. **Confirm**: A confirmation dialog will appear - click **"Export"** to proceed
4. **Monitor Progress**: Watch the real-time progress indicators for each collection:
   - ⏳ Pending - Collection waiting to be exported
   - ⏺️ In Progress - Collection currently being exported
   - ✅ Completed - Collection exported successfully
   - ❌ Error - Collection export failed

5. **View Summary**: After completion, review the export summary showing:
   - Success/Failure status
   - Total records exported
   - Number of errors encountered

## Exported Collections

The export includes the following collections:

| Collection | Description |
|------------|-------------|
| **users** | User accounts and profiles |
| **companies** | Client and contractor companies |
| **projects** | Project configurations |
| **buildings** | Building structures with floors and rooms |
| **categories** | Trade categories (from MasterFormat) |
| **trades** | Individual trade items |
| **todos** | Task and action items |
| **defects** | Defect tracking records |
| **safetyReports** | Safety incident reports |

## Verification

After export completes:

1. Click **"Verify Export"** button
2. The system will compare local record counts with Firebase
3. Review the verification results:
   - ✅ Match - Local and Firebase counts match
   - ⚠️ Mismatch - Counts differ (may need investigation)

## Technical Details

### Batch Processing
- Records are exported in batches of 500 to comply with Firestore limits
- Large collections may take several minutes to complete

### Error Handling
- If an error occurs during export, the process continues with other collections
- Detailed error messages are displayed for each failed collection
- You can retry the export for failed collections

### Data Integrity
- The export uses Firestore's `merge: true` option, preserving existing data
- Timestamps (`createdAt`, `modifiedAt`) are automatically added to all records
- Original record IDs are preserved for data consistency

## Troubleshooting

### "Firebase Not Configured" Error
**Solution**: Check your `.env` file and ensure all Firebase credentials are properly set

### "Permission Denied" Error
**Solution**: Check your Firestore security rules to ensure the authenticated user has write permissions

### Export Hangs or Times Out
**Solution**: 
- Check your internet connection
- Large datasets may take time - be patient
- Try exporting during off-peak hours

### Verification Mismatch
**Causes**:
- Some records failed to export (check error logs)
- Data was modified during export
- Network issues caused incomplete uploads

**Solution**: Re-run the export to sync any missing records

## Best Practices

1. **Backup First**: Ensure you have a local backup before running the export
2. **Off-Peak Hours**: For large datasets, export during off-peak hours
3. **Verify After Export**: Always run verification after completing the export
4. **Monitor Logs**: Check console logs for detailed information
5. **Incremental Sync**: For regular updates, use the "Sync to Firebase" button in Database Manager for individual collections

## Support

If you encounter issues not covered in this guide:
- Check the console logs for detailed error messages
- Verify your Firebase configuration
- Ensure your Firebase project has sufficient quotas
- Contact support with the export summary and error logs

## Files

The export functionality is implemented in:
- `/utils/firebaseExport.ts` - Core export logic
- `/app/firebase-export.tsx` - Export UI screen
- `/services/firebase.ts` - Firebase service wrapper
- `/config/firebase.ts` - Firebase configuration

## Data Source

The export reads data from:
- `/tmp/protrac_complete_database_export.json` - Complete database export file

This file contains all users, companies, projects, buildings, trades, todos, defects, and safety reports ready for Firebase export.
