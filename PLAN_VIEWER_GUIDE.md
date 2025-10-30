# Plan Viewer Integration Guide

## Overview
The Plan Viewer feature provides comprehensive 2D drawing viewing capabilities with markup tools, layer management, and side-by-side comparison functionality for construction drawings and plans.

## Features Implemented

### 1. Plan Management (`app/(tabs)/plans.tsx`)
- **Plan Library**: Organized view of all project plans
- **Filtering**: Filter by layer (architectural, structural, electrical, etc.)
- **Search**: Search plans by name and description
- **Grouping**: Plans grouped by building and floor
- **As-Built Toggle**: Quick filter for as-built drawings
- **Upload Integration**: Easy access to upload new plans

### 2. Plan Viewer (`app/plan-viewer.tsx`)
- **PDF & Image Support**: View both PDF documents and image files
  - Web: Native PDF viewing via iframe
  - Mobile: Image-based viewing for cross-platform compatibility
- **Zoom Controls**: Pinch-to-zoom and zoom buttons (1x to 5x)
- **Pan**: Pan around zoomed plans
- **Markup Tools**:
  - Pin: Drop location markers
  - Arrow: Draw directional arrows
  - Rectangle: Draw rectangular highlights
  - Circle: Draw circular highlights
  - Freehand: Draw custom shapes
  - Text: Add text annotations
  - Measurement: Add measurement lines
- **Color Picker**: 9 preset colors for markups
- **Layer Management**: Show/hide individual markups
- **Save Markups**: Persistent markup storage

### 3. Plan Upload (`app/plan-upload.tsx`)
- **File Selection**: Pick PDF or image files
- **Metadata**: Name, description, version tracking
- **Categorization**: 
  - Building and floor assignment
  - Layer classification (8 categories)
  - As-built designation
- **Version Control**: Track plan versions

### 4. Plan Comparison (`app/plan-comparison.tsx`)
- **Side-by-Side View**: Compare two plans simultaneously
- **Overlay Mode**: Superimpose plans with opacity control
- **Plan Swap**: Quick swap between left/right plans
- **Zoom Sync**: Synchronized zooming across both views

## Types Added

```typescript
export type PlanLayer = 
  | 'architectural' 
  | 'structural' 
  | 'mechanical' 
  | 'electrical' 
  | 'plumbing' 
  | 'landscape' 
  | 'fire_protection' 
  | 'other';

export type PlanMarkupType = 
  | 'pin' 
  | 'arrow' 
  | 'rectangle' 
  | 'circle' 
  | 'freehand' 
  | 'text' 
  | 'measurement';

export type PlanMarkup = {
  id: string;
  type: PlanMarkupType;
  color: string;
  strokeWidth: number;
  points: { x: number; y: number }[];
  text?: string;
  fontSize?: number;
  linkedDefectId?: string;
  linkedIssueId?: string;
  createdBy: string;
  createdByName: string;
  createdAt: string;
  modifiedAt?: string;
};

export type Plan = {
  id: string;
  projectId: string;
  buildingId: string;
  buildingName: string;
  floorId?: string;
  floorName?: string;
  name: string;
  description?: string;
  layer: PlanLayer;
  version: string;
  fileUrl: string;
  fileType: 'pdf' | 'image';
  fileSize: number;
  thumbnailUrl?: string;
  isAsBuilt: boolean;
  supersedes?: string;
  markups: PlanMarkup[];
  uploadedBy: string;
  uploadedByName: string;
  uploadedAt: string;
  modifiedAt?: string;
  modifiedBy?: string;
  modifiedByName?: string;
  syncStatus: 'synced' | 'pending' | 'failed';
};

export type PlanComparison = {
  id: string;
  name: string;
  leftPlanId: string;
  rightPlanId: string;
  notes?: string;
  createdBy: string;
  createdByName: string;
  createdAt: string;
};
```

## Usage

### Accessing Plans
1. Open hamburger menu from dashboard
2. Select "Plans" module
3. Browse plans organized by building/floor

### Viewing a Plan
1. Tap any plan card to open the viewer
2. Use pinch gestures or zoom buttons to zoom
3. Pan by dragging (when zoomed in)

### Adding Markups
1. Select a tool from the toolbar (pin, arrow, rectangle, etc.)
2. Tap the color button to change markup color
3. Draw on the plan:
   - **Pin**: Single tap to place
   - **Shapes**: Drag to draw
   - **Text**: Tap location, then enter text
4. Markups auto-save when completed

### Managing Layers
1. Tap the layers button (top right)
2. Toggle individual markups on/off
3. View markup details (creator, date)

### Comparing Plans
1. From plans list, tap comparison icon
2. Select two plans to compare
3. Choose view mode:
   - **Side-by-Side**: Split screen comparison
   - **Overlay**: Superimposed with opacity control
4. Use swap button to switch plan positions

### Uploading Plans
1. Tap the "+" icon in plans screen
2. Fill in plan details:
   - Name and description
   - Building and floor
   - Layer type
   - Version number
3. Select PDF or image file
4. Mark as as-built if applicable
5. Upload

## Integration with Other Modules

### Defects & Issues
- Markups can be linked to defects and design issues
- Use the link button to associate markup with existing issue
- Navigate from plan markup directly to issue details

### Documents
- Plans integrate with document management
- Version control tracks plan supersessions
- Related documents can reference plan markups

### Progress Tracking
- As-built markups document actual construction
- Compare as-built vs. design plans
- Track deviations and changes

## Web Compatibility

The plan viewer is fully web-compatible:
- **PDF Viewing**: Native browser PDF rendering via iframe
- **Image Viewing**: Standard image display
- **Touch/Mouse**: Supports both touch and mouse interactions
- **Responsive**: Adapts to different screen sizes

## Mobile Support

Optimized for mobile use:
- **Touch Gestures**: Pinch-to-zoom, pan, tap
- **Performance**: Efficient rendering for large plans
- **Offline**: View cached plans when offline
- **Camera Integration**: Take photos and upload as plans

## Best Practices

### Plan Organization
- Use consistent naming conventions
- Include version numbers in names
- Update supersedes field when uploading new versions
- Mark as-built plans appropriately

### Markup Usage
- Use pins for defect locations
- Use arrows for directional guidance
- Use rectangles/circles for area highlights
- Add text for clarification
- Choose appropriate colors (red for issues, green for approved areas)

### Comparison
- Compare same plan versions to track changes
- Use overlay mode to identify differences
- Side-by-side for detailed analysis

## Future Enhancements

### Planned Features
1. **3D Model Viewer**: Integration with BIM models
2. **Measurements**: Calibrated measurement tools
3. **Annotations Sync**: Real-time collaboration
4. **Export**: Export marked-up plans as PDF
5. **Hyperlinks**: Click markup to jump to linked issues
6. **Sheet Sets**: Manage multiple plan sheets as sets
7. **Plan History**: Track all plan revisions
8. **AR Overlay**: Augmented reality plan overlay on site

### Integration Opportunities
- **Schedule Integration**: Link plans to schedule activities
- **Cost Tracking**: Associate costs with plan areas
- **Quality Control**: QC checklists per plan zone
- **Safety**: Mark hazardous areas on plans

## Troubleshooting

### PDF Not Loading
- Check file URL is accessible
- Verify PDF is not password-protected
- Try converting to image format

### Markups Not Saving
- Check user permissions
- Verify network connectivity
- Check local storage space

### Zoom/Pan Issues
- Reset zoom to 1x
- Try different gestures
- Check device performance

### Comparison Not Working
- Verify both plans have same dimensions
- Check plan format compatibility
- Try side-by-side instead of overlay

## Technical Notes

### Storage
- Plans stored with URL references (not embedded)
- Markups stored as JSON in plan object
- Thumbnails generated for list view

### Performance
- Lazy loading for large plan lists
- Virtualized rendering for markups
- Optimized image formats

### Security
- Role-based access to plans
- Audit trail for markup changes
- Secure file URLs

## Support

For issues or feature requests related to the Plan Viewer:
1. Check this documentation first
2. Review error messages in console
3. Contact support with:
   - Plan details
   - Steps to reproduce
   - Screenshots if applicable
