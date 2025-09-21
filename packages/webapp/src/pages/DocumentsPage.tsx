import React, { useState } from 'react';
import { Document } from '../types';
import DocumentList from '../components/documents/DocumentList';
import DocumentPreview from '../components/documents/DocumentPreview';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Textarea } from '../components/ui/Textarea';

const DocumentsPage: React.FC = () => {
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [previewDocument, setPreviewDocument] = useState<Document | null>(null);
  const [editingDocument, setEditingDocument] = useState<Document | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newDocumentTitle, setNewDocumentTitle] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const handleDocumentSelect = (document: Document) => {
    setPreviewDocument(document);
  };

  const handleDocumentEdit = (document: Document | null) => {
    if (document === null) {
      // Create new document
      setIsCreateModalOpen(true);
      setNewDocumentTitle('');
    } else {
      // Edit existing document
      setEditingDocument(document);
    }
  };

  const handleCreateDocument = async () => {
    if (!newDocumentTitle.trim()) {
      alert('Please enter a document title');
      return;
    }

    setIsCreating(true);
    try {
      const { apiService } = await import('../services/api');
      await apiService.createDocument({ title: newDocumentTitle });
      setIsCreateModalOpen(false);
      setNewDocumentTitle('');
      // Refresh the document list by triggering a re-render
      window.location.reload();
    } catch (error) {
      console.error('Failed to create document:', error);
      alert('Failed to create document. Please try again.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleUpdateDocument = async () => {
    if (!editingDocument || !editingDocument.title.trim()) {
      alert('Please enter a document title');
      return;
    }

    try {
      const { apiService } = await import('../services/api');
      await apiService.updateDocument(editingDocument.id, {
        title: editingDocument.title,
      });
      setEditingDocument(null);
      // Refresh the document list
      window.location.reload();
    } catch (error) {
      console.error('Failed to update document:', error);
      alert('Failed to update document. Please try again.');
    }
  };

  const handleDeleteDocument = async (document: Document) => {
    try {
      const { apiService } = await import('../services/api');
      await apiService.deleteDocument(document.id);
      // Refresh the document list
      window.location.reload();
    } catch (error) {
      console.error('Failed to delete document:', error);
      alert('Failed to delete document. Please try again.');
    }
  };

  const handleExportDocument = async (document: Document) => {
    try {
      // This would implement the export functionality
      alert(`Export functionality for "${document.title}" would be implemented here.`);
    } catch (error) {
      console.error('Failed to export document:', error);
      alert('Failed to export document. Please try again.');
    }
  };

  return (
    <div>
      {/* Create Document Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create New Document"
      >
        <div className="space-y-4">
          <div>
            <label htmlFor="documentTitle" className="block text-sm font-medium text-gray-700 mb-1">
              Document Title
            </label>
            <Input
              id="documentTitle"
              type="text"
              value={newDocumentTitle}
              onChange={(e) => setNewDocumentTitle(e.target.value)}
              placeholder="Enter document title..."
              className="w-full"
            />
          </div>
          <div className="flex justify-end space-x-3">
            <Button
              variant="outline"
              onClick={() => setIsCreateModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateDocument}
              disabled={isCreating || !newDocumentTitle.trim()}
            >
              {isCreating ? 'Creating...' : 'Create Document'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Edit Document Modal */}
      <Modal
        isOpen={!!editingDocument}
        onClose={() => setEditingDocument(null)}
        title="Edit Document"
      >
        <div className="space-y-4">
          <div>
            <label htmlFor="editDocumentTitle" className="block text-sm font-medium text-gray-700 mb-1">
              Document Title
            </label>
            <Input
              id="editDocumentTitle"
              type="text"
              value={editingDocument?.title || ''}
              onChange={(e) =>
                setEditingDocument(
                  editingDocument
                    ? { ...editingDocument, title: e.target.value }
                    : null
                )
              }
              className="w-full"
            />
          </div>
          <div>
            <label htmlFor="editDocumentStatus" className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              id="editDocumentStatus"
              value={editingDocument?.status || 'draft'}
              onChange={(e) =>
                setEditingDocument(
                  editingDocument
                    ? {
                        ...editingDocument,
                        status: e.target.value as Document['status'],
                      }
                    : null
                )
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="draft">Draft</option>
              <option value="processing">Processing</option>
              <option value="ready">Ready</option>
              <option value="failed">Failed</option>
            </select>
          </div>
          <div className="flex justify-end space-x-3">
            <Button
              variant="outline"
              onClick={() => setEditingDocument(null)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpdateDocument}
              disabled={!editingDocument || !editingDocument.title.trim()}
            >
              Save Changes
            </Button>
          </div>
        </div>
      </Modal>

      <DocumentList
        onDocumentSelect={handleDocumentSelect}
        onDocumentEdit={handleDocumentEdit}
      />

      {/* Document Preview Modal */}
      <DocumentPreview
        document={previewDocument}
        isOpen={!!previewDocument}
        onClose={() => setPreviewDocument(null)}
        onEdit={handleDocumentEdit}
        onDelete={handleDeleteDocument}
        onExport={handleExportDocument}
      />
    </div>
  );
};

export default DocumentsPage;