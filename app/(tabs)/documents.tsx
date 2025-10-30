import { ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { useState } from 'react';
import type React from 'react';
import { FileText, Download, Folder, ChevronRight, ChevronDown } from 'lucide-react-native';
import Card from '@/components/Card';
import Header from '@/components/Header';
import Colors from '@/constants/colors';
import Spacing, { radius } from '@/constants/spacing';
import { useLanguage } from '@/contexts/LanguageContext';

type DocumentFile = {
  id: string;
  name: string;
  category: string;
  version: number;
  uploadedBy: string;
  uploadedAt: string;
};

type FolderNode = {
  id: string;
  name: string;
  type: 'folder';
  children: (FolderNode | DocumentFile)[];
  expanded?: boolean;
};

export default function DocumentsScreen() {
  const { t } = useLanguage();
  const mockDocumentTree: (FolderNode | DocumentFile)[] = [
    {
      id: 'folder1',
      name: 'Architectural',
      type: 'folder',
      expanded: false,
      children: [
        {
          id: '1',
          name: 'Floor Plans - Level 1-3',
          category: 'Architectural',
          version: 3,
          uploadedBy: 'Sarah Lee',
          uploadedAt: '2025-10-10 14:30',
        },
        {
          id: '2',
          name: 'Elevations - North & South',
          category: 'Architectural',
          version: 2,
          uploadedBy: 'Sarah Lee',
          uploadedAt: '2025-10-08 09:15',
        },
        {
          id: 'subfolder1',
          name: 'Details',
          type: 'folder',
          expanded: false,
          children: [
            {
              id: '3',
              name: 'Window Details',
              category: 'Architectural',
              version: 1,
              uploadedBy: 'Sarah Lee',
              uploadedAt: '2025-10-05 16:45',
            },
          ],
        },
      ],
    },
    {
      id: 'folder2',
      name: 'Structural',
      type: 'folder',
      expanded: false,
      children: [
        {
          id: '4',
          name: 'Foundation Drawings',
          category: 'Structural',
          version: 2,
          uploadedBy: 'Mike Chen',
          uploadedAt: '2025-10-08 09:15',
        },
        {
          id: '5',
          name: 'Steel Beams Layout',
          category: 'Structural',
          version: 4,
          uploadedBy: 'John Smith',
          uploadedAt: '2025-10-12 11:20',
        },
      ],
    },
    {
      id: 'folder3',
      name: 'MEP',
      type: 'folder',
      expanded: false,
      children: [
        {
          id: '6',
          name: 'HVAC System Layout',
          category: 'MEP',
          version: 1,
          uploadedBy: 'Tom Brown',
          uploadedAt: '2025-10-05 16:45',
        },
        {
          id: 'subfolder2',
          name: 'Electrical',
          type: 'folder',
          expanded: false,
          children: [
            {
              id: '7',
              name: 'Power Distribution',
              category: 'MEP',
              version: 2,
              uploadedBy: 'Tom Brown',
              uploadedAt: '2025-10-07 10:30',
            },
            {
              id: '8',
              name: 'Lighting Plan',
              category: 'MEP',
              version: 1,
              uploadedBy: 'Tom Brown',
              uploadedAt: '2025-10-06 14:15',
            },
          ],
        },
        {
          id: 'subfolder3',
          name: 'Plumbing',
          type: 'folder',
          expanded: false,
          children: [
            {
              id: '9',
              name: 'Water Supply',
              category: 'MEP',
              version: 1,
              uploadedBy: 'Tom Brown',
              uploadedAt: '2025-10-04 09:00',
            },
          ],
        },
      ],
    },
    {
      id: 'folder4',
      name: 'Shop Drawings',
      type: 'folder',
      expanded: false,
      children: [
        {
          id: '10',
          name: 'Steel Fabrication',
          category: 'Shop Drawing',
          version: 3,
          uploadedBy: 'John Smith',
          uploadedAt: '2025-10-11 15:45',
        },
      ],
    },
  ];

  const [documentTree, setDocumentTree] = useState(mockDocumentTree);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Architectural':
        return Colors.primary;
      case 'Structural':
        return Colors.danger;
      case 'MEP':
        return Colors.warning;
      case 'Shop Drawing':
        return Colors.info;
      default:
        return Colors.textSecondary;
    }
  };

  const toggleFolder = (folderId: string, items: (FolderNode | DocumentFile)[]): (FolderNode | DocumentFile)[] => {
    return items.map(item => {
      if ('type' in item && item.type === 'folder') {
        if (item.id === folderId) {
          return { ...item, expanded: !item.expanded };
        }
        if (item.children) {
          return { ...item, children: toggleFolder(folderId, item.children) };
        }
      }
      return item;
    });
  };

  const handleFolderPress = (folderId: string) => {
    setDocumentTree(prev => toggleFolder(folderId, prev));
  };

  const renderTreeItem = (item: FolderNode | DocumentFile, depth: number = 0): React.ReactElement => {
    if ('type' in item && item.type === 'folder') {
      return (
        <View key={item.id}>
          <Pressable
            style={[styles.folderItem, { paddingLeft: Spacing.lg + depth * 20 }]}
            onPress={() => handleFolderPress(item.id)}
          >
            <View style={styles.folderHeader}>
              {item.expanded ? (
                <ChevronDown size={20} color={Colors.textSecondary} />
              ) : (
                <ChevronRight size={20} color={Colors.textSecondary} />
              )}
              <Folder size={20} color={Colors.warning} />
              <Text style={styles.folderName}>{item.name}</Text>
              <Text style={styles.folderCount}>({item.children.length})</Text>
            </View>
          </Pressable>
          {item.expanded && item.children.map(child => renderTreeItem(child, depth + 1))}
        </View>
      );
    }

    const doc = item as DocumentFile;
    return (
      <Card
        key={doc.id}
        style={[styles.documentCard, { marginLeft: depth * 20 }]}
        testID={`document-${doc.id}`}
      >
        <View style={styles.documentHeader}>
          <View style={styles.documentTitleRow}>
            <FileText size={18} color={getCategoryColor(doc.category)} />
            <Text style={styles.documentName}>{doc.name}</Text>
          </View>
          <View style={styles.versionBadge}>
            <Text style={styles.versionText}>v{doc.version}</Text>
          </View>
        </View>
        
        <View style={[styles.categoryBadge, { backgroundColor: `${getCategoryColor(doc.category)}20` }]}>
          <Text style={[styles.categoryText, { color: getCategoryColor(doc.category) }]}>
            {doc.category}
          </Text>
        </View>
        
        <View style={styles.documentInfo}>
          <Text style={styles.infoLabel}>{t.documents.uploadedBy}:</Text>
          <Text style={styles.infoValue}>{doc.uploadedBy}</Text>
        </View>
        
        <View style={styles.documentInfo}>
          <Text style={styles.infoLabel}>{t.documents.uploadedAt}:</Text>
          <Text style={styles.infoValue}>{doc.uploadedAt}</Text>
        </View>
        
        <View style={styles.actions}>
          <Pressable style={styles.actionButton}>
            <Download size={16} color={Colors.primary} />
            <Text style={styles.actionText}>{t.documents.download}</Text>
          </Pressable>
        </View>
      </Card>
    );
  };

  return (
    <View style={styles.container}>
      <Header title={t.documents.documentControl} />
      
      <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>{t.documents.projectDocuments}</Text>
          <Text style={styles.subtitle}>
            {t.documents.browseFolders}
          </Text>
        </View>

        <View style={styles.documentsList}>
          {documentTree.map(item => renderTreeItem(item))}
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
  documentsList: {
    gap: Spacing.sm,
  },
  folderItem: {
    paddingVertical: Spacing.md,
    paddingRight: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: radius.sm,
    marginBottom: Spacing.xs,
  },
  folderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  folderName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  folderCount: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  documentCard: {
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  documentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  documentTitleRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  documentName: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  versionBadge: {
    backgroundColor: Colors.muted,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: 8,
  },
  versionText: {
    fontSize: 10,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: 8,
  },
  categoryText: {
    fontSize: 10,
    fontWeight: '600' as const,
  },
  documentInfo: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  infoLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    minWidth: 80,
  },
  infoValue: {
    flex: 1,
    fontSize: 12,
    color: Colors.textPrimary,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.xs,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.xs,
  },
  actionText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: Colors.primary,
  },
});
