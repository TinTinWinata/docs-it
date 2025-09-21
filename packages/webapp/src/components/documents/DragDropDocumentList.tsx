import React, { useState, useCallback } from 'react';
import { Document } from '../../types';
import { useDocuments, useFolders } from '../../hooks/useApi';
import { Button } from '../ui/Button';
import { Select } from '../ui/Select';
import SearchFilters from './SearchFilters';
import DocumentCard from './DocumentCard';
import FolderTree from './FolderTree';
import TagsManager from './TagsManager';
import { GripVertical, FolderOpen, Tag } from 'lucide-react';

interface DragDropDocumentListProps {
  onDocumentSelect: (document: Document) => void;
  onDocumentEdit: (document: Document) => void;
}

const DragDropDocumentList: React.FC<DragDropDocumentListProps> = ({
  onDocumentSelect,
  onDocumentEdit,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState<any>({});
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
  const [showOrganizationPanel, setShowOrganizationPanel] = useState(true);
  const [draggedDocument, setDraggedDocument] = useState<Document | null>(null);
  const [dropTarget, setDropTarget] = useState<string | null>(null);

  const {
    data: documentsResponse,
    loading,
    error,
    refetch,
  } = useDocuments(currentPage, 12, { ...filters, folderId: selectedFolderId, tagIds: selectedTagIds });

  const { data: foldersResponse, refetch: refetchFolders } = useFolders();

  const documents = documentsResponse?.data || [];
  const folders = foldersResponse?.data || [];
  const pagination = documentsResponse?.pagination;

  // Drag and drop handlers
  const handleDragStart = useCallback((document: Document, e: React.DragEvent) => {
    setDraggedDocument(document);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', document.id);

    // Add drag image
    const dragImage = document.createElement('div');
    dragImage.className = 'bg-blue-100 border border-blue-300 rounded px-3 py-2 text-sm font-medium text-blue-800 shadow-lg';
    dragImage.textContent = document.title;
    document.body.appendChild(dragImage);
    e.dataTransfer.setDragImage(dragImage, 0, 0);
    setTimeout(() => document.body.removeChild(dragImage), 0);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent, targetType: string, targetId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDropTarget(`${targetType}-${targetId}`);
  }, []);

  const handleDragLeave = useCallback(() => {
    setDropTarget(null);
  }, []);

  const handleDrop = useCallback(async (e: React.DragEvent, targetType: string, targetId: string) => {
    e.preventDefault();

    if (!draggedDocument) return;

    try {
      const { apiService } = await import('../../services/api');

      if (targetType === 'folder') {
        await apiService.updateDocument(draggedDocument.id, { folderId: targetId || null });
      } else if (targetType === 'tag') {
        // For tags, we'll add the tag to the document
        await apiService.updateDocument(draggedDocument.id, { tagIds: [targetId] });
      }

      refetch();
      refetchFolders();
    } catch (error) {
      console.error('Failed to move document:', error);
      alert('Failed to move document. Please try again.');
    } finally {
      setDraggedDocument(null);
      setDropTarget(null);
    }
  }, [draggedDocument, refetch, refetchFolders]);

  const getDropTargetClasses = (targetType: string, targetId: string) => {
    const targetKey = `${targetType}-${targetId}`;
    return dropTarget === targetKey
      ? 'bg-blue-50 border-2 border-blue-400 border-dashed'
      : 'border-2 border-transparent';
  };

  const handleDocumentMove = async (documentId: string, targetType: string, targetId: string) => {
    try {
      const { apiService } = await import('../../services/api');

      if (targetType === 'folder') {
        await apiService.updateDocument(documentId, { folderId: targetId || null });
      } else if (targetType === 'tag') {
        await apiService.updateDocument(documentId, { tagIds: [targetId] });
      }

      refetch();
      refetchFolders();
    } catch (error) {
      console.error('Failed to move document:', error);
      alert('Failed to move document. Please try again.');
    }
  };

  const DraggableDocumentCard: React.FC<{ document: Document }> = ({ document }) => (
    <div
      draggable
      onDragStart={(e) => handleDragStart(document, e)}
      className="relative group"
    >
      <div className="absolute left-1 top-1/2 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
        <GripVertical className="h-4 w-4 text-gray-400" />
      </div>
      <DocumentCard
        document={document}
        viewMode={{ type: 'grid', density: 'normal' }}
        onSelect={onDocumentSelect}
        onEdit={onDocumentEdit}
        onDelete={async (doc) => {
          try {
            const { apiService } = await import('../../services/api');
            await apiService.deleteDocument(doc.id);
            refetch();
          } catch (error) {
            console.error('Failed to delete document:', error);
          }
        }}
        onExport={async (doc) => {
          alert(`Export ${doc.title}`);
        }}
      />
    </div>
  );

  if (loading && documents.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading documents...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <span className="text-red-400">⚠️</span>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">Error loading documents</h3>
            <div className="mt-2 text-sm text-red-700">
              <p>{error.message}</p>
            </div>
            <div className="mt-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => refetch()}
              >
                Try Again
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-6">
      {/* Organization Panel */}
      <div className={`w-80 flex-shrink-0 ${showOrganizationPanel ? 'block' : 'hidden'}`}>
        <div className="bg-white rounded-lg border border-gray-200 p-6 sticky top-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Organization</h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowOrganizationPanel(!showOrganizationPanel)}
            >
              ←
            </Button>
          </div>

          {/* Drop Zone for Folders */}
          <div className="mb-6">
            <div className="text-sm font-medium text-gray-700 mb-2 flex items-center">
              <FolderOpen className="h-4 w-4 mr-1" />
              Folders (Drop documents here)
            </div>
            <div
              className={`rounded-lg p-2 ${getDropTargetClasses('folder', '')}`}
              onDragOver={(e) => handleDragOver(e, 'folder', '')}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, 'folder', '')}
            >
              <FolderTree
                folders={folders}
                selectedFolderId={selectedFolderId}
                onFolderSelect={(folder) => setSelectedFolderId(folder.id || null)}
                onFolderCreate={async (name, parentId) => {
                  try {
                    const { apiService } = await import('../../services/api');
                    await apiService.createFolder({ name, parentId });
                    refetchFolders();
                  } catch (error) {
                    console.error('Failed to create folder:', error);
                  }
                }}
                onFolderUpdate={async (folderId, updates) => {
                  try {
                    const { apiService } = await import('../../services/api');
                    await apiService.updateFolder(folderId, updates);
                    refetchFolders();
                  } catch (error) {
                    console.error('Failed to update folder:', error);
                  }
                }}
                onFolderDelete={async (folderId) => {
                  try {
                    const { apiService } = await import('../../services/api');
                    await apiService.deleteFolder(folderId);
                    if (selectedFolderId === folderId) {
                      setSelectedFolderId(null);
                    }
                    refetchFolders();
                  } catch (error) {
                    console.error('Failed to delete folder:', error);
                  }
                }}
              />
            </div>
          </div>

          {/* Drop Zone for Tags */}
          <div>
            <div className="text-sm font-medium text-gray-700 mb-2 flex items-center">
              <Tag className="h-4 w-4 mr-1" />
              Tags (Drop documents here)
            </div>
            <div
              className={`rounded-lg p-2 ${getDropTargetClasses('tag', '')}`}
              onDragOver={(e) => handleDragOver(e, 'tag', '')}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, 'tag', '')}
            >
              <TagsManager
                tags={[]}
                selectedTags={[]}
                onTagSelect={() => {}}
                onTagDeselect={() => {}}
                onTagCreate={async (name, color) => {
                  try {
                    const { apiService } = await import('../../services/api');
                    await apiService.createTag({ name, color });
                    refetchFolders();
                  } catch (error) {
                    console.error('Failed to create tag:', error);
                  }
                }}
                onTagUpdate={async (tagId, updates) => {
                  try {
                    const { apiService } = await import('../../services/api');
                    await apiService.updateTag(tagId, updates);
                    refetchFolders();
                  } catch (error) {
                    console.error('Failed to update tag:', error);
                  }
                }}
                onTagDelete={async (tagId) => {
                  try {
                    const { apiService } = await import('../../services/api');
                    await apiService.deleteTag(tagId);
                    refetchFolders();
                  } catch (error) {
                    console.error('Failed to delete tag:', error);
                  }
                }}
                showCreate={true}
              />
            </div>
          </div>

          {/* Quick Move Actions */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="text-sm font-medium text-gray-700 mb-2">Quick Actions</h4>
            <div className="space-y-2">
              <Select
                value=""
                onValueChange={(folderId) => {
                  if (draggedDocument) {
                    handleDocumentMove(draggedDocument.id, 'folder', folderId);
                  }
                }}
                placeholder="Move selected to folder..."
                disabled={!draggedDocument}
              >
                <option value="" disabled>Move to folder...</option>
                <option value="">Uncategorized</option>
                {folders.map(folder => (
                  <option key={folder.id} value={folder.id}>
                    {folder.name}
                  </option>
                ))}
              </Select>

              {draggedDocument && (
                <div className="text-xs text-gray-500">
                  Dragging: {draggedDocument.title}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            {!showOrganizationPanel && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowOrganizationPanel(true)}
              >
                → Organization
              </Button>
            )}
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Documents</h2>
              <p className="text-gray-600 mt-1">
                Drag and drop documents to organize them
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <Button onClick={() => onDocumentEdit(null as any)}>
              New Document
            </Button>
          </div>
        </div>

        {/* Instructions */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-center space-x-2">
            <GripVertical className="h-5 w-5 text-blue-600" />
            <span className="text-sm font-medium text-blue-900">
              Drag and drop documents to folders or tags in the organization panel
            </span>
          </div>
        </div>

        {/* Search and filters */}
        <SearchFilters
          filters={filters}
          onFiltersChange={(newFilters) => {
            setFilters(newFilters);
            setCurrentPage(1);
          }}
          totalResults={pagination?.total || 0}
        />

        {/* Documents Grid */}
        {documents.length === 0 ? (
          <div className="bg-white rounded-lg border-2 border-dashed border-gray-300 p-12 text-center">
            <div className="text-gray-400 text-6xl mb-4">📄</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No documents found</h3>
            <p className="text-gray-600 mb-6">
              {filters.search || filters.status
                ? 'Try adjusting your filters or search terms.'
                : 'Get started by creating your first document.'}
            </p>
            <Button onClick={() => onDocumentEdit(null as any)}>
              Create Document
            </Button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {documents.map((document) => (
                <DraggableDocumentCard key={document.id} document={document} />
              ))}
            </div>

            {/* Pagination */}
            {pagination && pagination.pages > 1 && (
              <div className="flex items-center justify-between mt-8">
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </Button>
                  <span className="text-sm text-gray-700">
                    Page {currentPage} of {pagination.pages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(currentPage + 1)}
                    disabled={currentPage === pagination.pages}
                  >
                    Next
                  </Button>
                </div>
                <div className="text-sm text-gray-600">
                  Showing {(currentPage - 1) * pagination.limit + 1} to{' '}
                  {Math.min(currentPage * pagination.limit, pagination.total)} of {pagination.total} results
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default DragDropDocumentList;