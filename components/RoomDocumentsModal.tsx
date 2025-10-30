import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useState, useEffect, useMemo, useCallback } from 'react';
import { X, FileText, Folder, ChevronRight, ChevronDown, Download } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Colors from '@/constants/colors';
import Spacing, { radius } from '@/constants/spacing';
import Card from '@/components/Card';

type DocumentFile = {
  id: string;
  name: string;
  category: string;
  roomType?: string;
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

type Props = {
  visible: boolean;
  onClose: () => void;
  roomType: string;
  roomName: string;
};

const ROOM_TYPE_CATEGORIES: Record<string, string[]> = {
  'Bedroom': ['Architectural', 'MEP', 'Finishes'],
  'Bathroom': ['Architectural', 'MEP', 'Plumbing', 'Finishes'],
  'Kitchen': ['Architectural', 'MEP', 'Plumbing', 'Electrical', 'Finishes'],
  'Living Room': ['Architectural', 'MEP', 'Finishes'],
  'Corridor': ['Architectural', 'MEP', 'Finishes'],
  'Lobby': ['Architectural', 'Structural', 'MEP', 'Finishes'],
  'Office': ['Architectural', 'MEP', 'Electrical', 'Finishes'],
};

export default function RoomDocumentsModal({ visible, onClose, roomType, roomName }: Props) {
  const [documents, setDocuments] = useState<DocumentFile[]>([]);
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());

  const loadDocuments = useCallback(async () => {
    try {
      const stored = await AsyncStorage.getItem('room_documents');
      if (stored) {
        const allDocs: DocumentFile[] = JSON.parse(stored);
        const relevantDocs = allDocs.filter(doc => 
          !doc.roomType || doc.roomType === roomType
        );
        setDocuments(relevantDocs);
      } else {
        const mockDocs = generateMockDocuments(roomType);
        setDocuments(mockDocs);
        await AsyncStorage.setItem('room_documents', JSON.stringify(mockDocs));
      }
    } catch (error) {
      console.error('Error loading documents:', error);
      const mockDocs = generateMockDocuments(roomType);
      setDocuments(mockDocs);
    }
  }, [roomType]);

  useEffect(() => {
    if (visible) {
      loadDocuments();
    }
  }, [visible, loadDocuments]);

  const generateMockDocuments = (roomType: string): DocumentFile[] => {
    const categories = ROOM_TYPE_CATEGORIES[roomType] || ['Architectural'];
    const docs: DocumentFile[] = [];

    categories.forEach((category, idx) => {
      docs.push({
        id: `doc_${roomType}_${idx}`,
        name: `${category} Drawings - ${roomType}`,
        category,
        roomType,
        version: 1,
        uploadedBy: 'System',
        uploadedAt: new Date().toISOString(),
      });
    });

    return docs;
  };

  const documentTree = useMemo(() => {
    const tree: FolderNode[] = [];
    const categories = new Map<string, DocumentFile[]>();

    documents.forEach(doc => {
      if (!categories.has(doc.category)) {
        categories.set(doc.category, []);
      }
      categories.get(doc.category)!.push(doc);
    });

    categories.forEach((docs, category) => {
      tree.push({
        id: `folder_${category}`,
        name: category,
        type: 'folder',
        children: docs,
        expanded: expandedFolders.has(category),
      });
    });

    return tree;
  }, [documents, expandedFolders]);

  const toggleFolder = (folderId: string) => {
    const categoryName = folderId.replace('folder_', '');
    setExpandedFolders(prev => {
      const newSet = new Set(prev);
      if (newSet.has(categoryName)) {
        newSet.delete(categoryName);
      } else {
        newSet.add(categoryName);
      }
      return newSet;
    });
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Architectural':
        return Colors.primary;
      case 'Structural':
        return Colors.danger;
      case 'MEP':
      case 'Mechanical':
      case 'Electrical':
      case 'Plumbing':
        return Colors.warning;
      case 'Finishes':
        return Colors.success;
      default:
        return Colors.textSecondary;
    }
  };

  const isDocumentFile = (item: FolderNode | DocumentFile): item is DocumentFile => {
    return 'name' in item && 'category' in item && !('type' in item);
  };

  const renderDocument = (doc: DocumentFile) => (
    <Card key={doc.id} style={styles.documentCard}>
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
        <Text style={styles.infoLabel}>Uploaded by:</Text>
        <Text style={styles.infoValue}>{doc.uploadedBy}</Text>
      </View>

      <View style={styles.documentInfo}>
        <Text style={styles.infoLabel}>Uploaded at:</Text>
        <Text style={styles.infoValue}>
          {new Date(doc.uploadedAt).toLocaleString()}
        </Text>
      </View>

      <View style={styles.actions}>
        <Pressable style={styles.actionButton}>
          <Download size={16} color={Colors.primary} />
          <Text style={styles.actionText}>Download</Text>
        </Pressable>
      </View>
    </Card>
  );

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Documents - {roomName}</Text>
          <Pressable onPress={onClose} hitSlop={8}>
            <X size={28} color={Colors.textPrimary} />
          </Pressable>
        </View>

        <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
          <View style={styles.infoBox}>
            <Text style={styles.infoBoxText}>
              Showing documents for: {roomType}
            </Text>
          </View>

          {documentTree.length === 0 ? (
            <View style={styles.emptyState}>
              <FileText size={48} color={Colors.textSecondary} />
              <Text style={styles.emptyStateText}>No documents available</Text>
              <Text style={styles.emptyStateSubtext}>
                Documents for {roomType} will appear here
              </Text>
            </View>
          ) : (
            <View style={styles.documentsList}>
              {documentTree.map(folder => (
                <View key={folder.id}>
                  <Pressable
                    style={styles.folderItem}
                    onPress={() => toggleFolder(folder.id)}
                  >
                    <View style={styles.folderHeader}>
                      {folder.expanded ? (
                        <ChevronDown size={20} color={Colors.textSecondary} />
                      ) : (
                        <ChevronRight size={20} color={Colors.textSecondary} />
                      )}
                      <Folder size={20} color={Colors.warning} />
                      <Text style={styles.folderName}>{folder.name}</Text>
                      <Text style={styles.folderCount}>({folder.children.length})</Text>
                    </View>
                  </Pressable>
                  {folder.expanded && folder.children
                    .filter(isDocumentFile)
                    .map(doc => renderDocument(doc))}
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.outline,
  },
  title: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    flex: 1,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
  },
  infoBox: {
    backgroundColor: `${Colors.info}15`,
    borderRadius: 8,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    borderLeftWidth: 3,
    borderLeftColor: Colors.info,
  },
  infoBoxText: {
    fontSize: 14,
    color: Colors.textPrimary,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxl * 2,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    marginTop: Spacing.lg,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: Spacing.xs,
  },
  documentsList: {
    gap: Spacing.sm,
  },
  folderItem: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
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
    marginLeft: Spacing.xl,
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
