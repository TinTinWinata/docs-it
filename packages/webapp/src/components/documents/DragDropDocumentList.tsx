import React, { useState } from 'react';
import { Document } from '../../types';
import { useDocuments } from '../../hooks/useApi';
import { Button } from '../ui/Button';
import SearchFilters from './SearchFilters';
import DocumentCard from './DocumentCard';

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

  const {
    data: documentsResponse,
    loading,
    error,
    refetch,
  } = useDocuments(currentPage, 12, filters);

  const documents = documentsResponse?.data || [];
  const pagination = documentsResponse?.pagination;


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
    <div>
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Documents</h2>
            <p className="text-gray-600 mt-1">
              Manage your documents
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <Button onClick={() => onDocumentEdit(null as any)}>
              New Document
            </Button>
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
                <DocumentCard
                  key={document.id}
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
  );
};

export default DragDropDocumentList;