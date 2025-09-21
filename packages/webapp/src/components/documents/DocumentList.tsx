import React, { useState, useCallback } from 'react';
import { useDocuments, useFolders, useTags } from '../../hooks/useApi';
import { Document, ViewMode, DocumentFilters, Folder, Tag } from '../../types';
import { Button } from '../ui/Button';
import { Select } from '../ui/Select';
import SearchFilters from './SearchFilters';
import DocumentCard from './DocumentCard';
import FolderTree from './FolderTree';
import TagsManager from './TagsManager';

interface DocumentListProps {
  onDocumentSelect: (document: Document) => void;
  onDocumentEdit: (document: Document) => void;
}

const DocumentList: React.FC<DocumentListProps> = ({
  onDocumentSelect,
  onDocumentEdit,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState<DocumentFilters>({});
  const [viewMode, setViewMode] = useState<ViewMode>({
    type: 'grid',
    density: 'normal',
  });
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
  const [showOrganizationPanel, setShowOrganizationPanel] = useState(true);
  const [selectedDocuments, setSelectedDocuments] = useState<Set<string>>(new Set());
  const [showBulkActions, setShowBulkActions] = useState(false);

  const {
    data: documentsResponse,
    loading,
    error,
    refetch,
  } = useDocuments(currentPage, 12, { ...filters, folderId: selectedFolderId, tagIds: selectedTagIds });

  const { data: foldersResponse, refetch: refetchFolders } = useFolders();
  const { data: tagsResponse, refetch: refetchTags } = useTags();

  const folders = foldersResponse?.data || [];
  const tags = tagsResponse?.data || [];

  const documents = documentsResponse?.data || [];
  const pagination = documentsResponse?.pagination;

  // Show/hide bulk actions based on selection
  React.useEffect(() => {
    setShowBulkActions(selectedDocuments.size > 0);
  }, [selectedDocuments]);

  const handleFiltersChange = useCallback((newFilters: DocumentFilters) => {
    setFilters(newFilters);
    setCurrentPage(1); // Reset to first page when filters change
  }, []);

  const handlePageChange = (newPage: number) => {
    if (pagination && newPage >= 1 && newPage <= pagination.pages) {
      setCurrentPage(newPage);
    }
  };

  // Folder handlers
  const handleFolderSelect = (folder: Folder) => {
    setSelectedFolderId(folder.id || null);
    setCurrentPage(1);
  };

  const handleFolderCreate = async (name: string, parentId?: string) => {
    try {
      const { apiService } = await import('../../services/api');
      await apiService.createFolder({ name, parentId });
      refetchFolders();
    } catch (error) {
      console.error('Failed to create folder:', error);
      alert('Failed to create folder. Please try again.');
    }
  };

  const handleFolderUpdate = async (folderId: string, updates: Partial<Folder>) => {
    try {
      const { apiService } = await import('../../services/api');
      await apiService.updateFolder(folderId, updates);
      refetchFolders();
    } catch (error) {
      console.error('Failed to update folder:', error);
      alert('Failed to update folder. Please try again.');
    }
  };

  const handleFolderDelete = async (folderId: string) => {
    try {
      const { apiService } = await import('../../services/api');
      await apiService.deleteFolder(folderId);
      if (selectedFolderId === folderId) {
        setSelectedFolderId(null);
      }
      refetchFolders();
    } catch (error) {
      console.error('Failed to delete folder:', error);
      alert('Failed to delete folder. Please try again.');
    }
  };

  // Tag handlers
  const handleTagSelect = (tagId: string) => {
    setSelectedTagIds(prev => [...prev, tagId]);
    setCurrentPage(1);
  };

  const handleTagDeselect = (tagId: string) => {
    setSelectedTagIds(prev => prev.filter(id => id !== tagId));
    setCurrentPage(1);
  };

  const handleTagCreate = async (name: string, color?: string) => {
    try {
      const { apiService } = await import('../../services/api');
      await apiService.createTag({ name, color });
      refetchTags();
    } catch (error) {
      console.error('Failed to create tag:', error);
      alert('Failed to create tag. Please try again.');
    }
  };

  const handleTagUpdate = async (tagId: string, updates: Partial<Tag>) => {
    try {
      const { apiService } = await import('../../services/api');
      await apiService.updateTag(tagId, updates);
      refetchTags();
    } catch (error) {
      console.error('Failed to update tag:', error);
      alert('Failed to update tag. Please try again.');
    }
  };

  const handleTagDelete = async (tagId: string) => {
    try {
      const { apiService } = await import('../../services/api');
      await apiService.deleteTag(tagId);
      setSelectedTagIds(prev => prev.filter(id => id !== tagId));
      refetchTags();
    } catch (error) {
      console.error('Failed to delete tag:', error);
      alert('Failed to delete tag. Please try again.');
    }
  };

  // Bulk selection handlers
  const handleDocumentSelect = (documentId: string, isSelected: boolean) => {
    setSelectedDocuments(prev => {
      const newSet = new Set(prev);
      if (isSelected) {
        newSet.add(documentId);
      } else {
        newSet.delete(documentId);
      }
      return newSet;
    });
  };

  const handleSelectAll = () => {
    if (selectedDocuments.size === documents.length) {
      setSelectedDocuments(new Set());
    } else {
      setSelectedDocuments(new Set(documents.map(doc => doc.id)));
    }
  };

  const handleClearSelection = () => {
    setSelectedDocuments(new Set());
  };

  const handleBulkDelete = async () => {
    if (selectedDocuments.size === 0) return;

    if (confirm(`Are you sure you want to delete ${selectedDocuments.size} document(s)?`)) {
      try {
        const { apiService } = await import('../../services/api');
        await Promise.all(
          Array.from(selectedDocuments).map(docId => apiService.deleteDocument(docId))
        );
        setSelectedDocuments(new Set());
        refetch();
      } catch (error) {
        console.error('Failed to delete documents:', error);
        alert('Failed to delete some documents. Please try again.');
      }
    }
  };

  const handleBulkExport = async () => {
    if (selectedDocuments.size === 0) return;

    try {
      alert(`Bulk export functionality for ${selectedDocuments.size} documents would be implemented here.`);
    } catch (error) {
      console.error('Failed to export documents:', error);
      alert('Failed to export documents. Please try again.');
    }
  };

  const handleBulkTag = async (tagId: string) => {
    if (selectedDocuments.size === 0) return;

    try {
      const { apiService } = await import('../../services/api');
      await Promise.all(
        Array.from(selectedDocuments).map(docId =>
          apiService.updateDocument(docId, { tagIds: [tagId] })
        )
      );
      setSelectedDocuments(new Set());
      refetch();
    } catch (error) {
      console.error('Failed to tag documents:', error);
      alert('Failed to tag documents. Please try again.');
    }
  };

  const handleBulkFolder = async (folderId: string) => {
    if (selectedDocuments.size === 0) return;

    try {
      const { apiService } = await import('../../services/api');
      await Promise.all(
        Array.from(selectedDocuments).map(docId =>
          apiService.updateDocument(docId, { folderId })
        )
      );
      setSelectedDocuments(new Set());
      refetch();
    } catch (error) {
      console.error('Failed to move documents:', error);
      alert('Failed to move documents. Please try again.');
    }
  };

  const handleDelete = async (document: Document) => {
    try {
      const { apiService } = await import('../../services/api');
      await apiService.deleteDocument(document.id);
      refetch(); // Refresh the list
    } catch (error) {
      console.error('Failed to delete document:', error);
      alert('Failed to delete document. Please try again.');
    }
  };

  const handleExport = async (document: Document) => {
    try {
      // This would implement the export functionality
      alert(`Export functionality for "${document.title}" would be implemented here.`);
    } catch (error) {
      console.error('Failed to export document:', error);
      alert('Failed to export document. Please try again.');
    }
  };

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

          {/* Folder Tree */}
          <div className="mb-6">
            <FolderTree
              folders={folders}
              selectedFolderId={selectedFolderId}
              onFolderSelect={handleFolderSelect}
              onFolderCreate={handleFolderCreate}
              onFolderUpdate={handleFolderUpdate}
              onFolderDelete={handleFolderDelete}
            />
          </div>

          {/* Tags Manager */}
          <div>
            <TagsManager
              tags={tags}
              selectedTags={selectedTagIds}
              onTagSelect={handleTagSelect}
              onTagDeselect={handleTagDeselect}
              onTagCreate={handleTagCreate}
              onTagUpdate={handleTagUpdate}
              onTagDelete={handleTagDelete}
            />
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
                Manage and organize your documentation
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            {/* View mode selector */}
            <Select
              value={`${viewMode.type}-${viewMode.density}`}
              onChange={(e) => {
                const [type, density] = e.target.value.split('-') as [ViewMode['type'], ViewMode['density']];
                setViewMode({ type, density });
              }}
              options={[
                { value: 'grid-compact', label: 'Grid (Compact)' },
                { value: 'grid-normal', label: 'Grid (Normal)' },
                { value: 'grid-spacious', label: 'Grid (Spacious)' },
                { value: 'list-compact', label: 'List (Compact)' },
                { value: 'list-normal', label: 'List (Normal)' },
                { value: 'list-spacious', label: 'List (Spacious)' },
              ]}
            />

            {/* New document button */}
            <Button onClick={() => onDocumentEdit(null as any)}>
              New Document
            </Button>
          </div>
        </div>

        {/* Bulk Actions Bar */}
        {showBulkActions && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <span className="text-sm font-medium text-blue-900">
                  {selectedDocuments.size} document{selectedDocuments.size !== 1 ? 's' : ''} selected
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSelectAll}
                >
                  {selectedDocuments.size === documents.length ? 'Deselect All' : 'Select All'}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClearSelection}
                >
                  Clear Selection
                </Button>
              </div>

              <div className="flex items-center space-x-2">
                {/* Move to Folder */}
                <Select
                  value=""
                  onChange={(e) => handleBulkFolder(e.target.value)}
                  placeholder="Move to folder..."
                  options={[
                    { value: '', label: 'Move to folder...', disabled: true },
                    ...folders.map(folder => ({ value: folder.id, label: folder.name }))
                  ]}
                />

                {/* Add Tags */}
                <Select
                  value=""
                  onChange={(e) => handleBulkTag(e.target.value)}
                  placeholder="Add tags..."
                  options={[
                    { value: '', label: 'Add tags...', disabled: true },
                    ...tags.map(tag => ({ value: tag.id, label: tag.name }))
                  ]}
                />

                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleBulkExport}
                >
                  Export
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleBulkDelete}
                  className="text-red-600 border-red-600 hover:bg-red-50"
                >
                  Delete
                </Button>
              </div>
            </div>
          </div>
        )}

      {/* Search and filters */}
      <SearchFilters
        filters={filters}
        onFiltersChange={handleFiltersChange}
        totalResults={pagination?.total || 0}
      />

      {/* Documents grid/list */}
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
          <div
            className={`
              ${viewMode.type === 'grid'
                ? `grid gap-4 ${
                    viewMode.density === 'compact'
                      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
                      : viewMode.density === 'spacious'
                      ? 'grid-cols-1 lg:grid-cols-2 xl:grid-cols-3'
                      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                  }`
                : 'space-y-4'
              }
            `}
          >
            {documents.map((document) => (
              <DocumentCard
                key={document.id}
                document={document}
                viewMode={viewMode}
                onSelect={onDocumentSelect}
                onEdit={onDocumentEdit}
                onDelete={handleDelete}
                onExport={handleExport}
                onBulkSelect={handleDocumentSelect}
                isSelected={selectedDocuments.has(document.id)}
                showBulkActions={showBulkActions}
              />
            ))}
          </div>

          {/* Pagination */}
          {pagination && pagination.pages > 1 && (
            <div className="flex items-center justify-between mt-8">
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage - 1)}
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
                  onClick={() => handlePageChange(currentPage + 1)}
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

export default DocumentList;