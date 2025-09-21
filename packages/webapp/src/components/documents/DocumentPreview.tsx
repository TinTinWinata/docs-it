import React, { useState } from 'react';
import { Document } from '../../types';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

interface DocumentPreviewProps {
  document: Document | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (document: Document) => void;
  onDelete: (document: Document) => void;
  onExport: (document: Document) => void;
}

const DocumentPreview: React.FC<DocumentPreviewProps> = ({
  document,
  isOpen,
  onClose,
  onEdit,
  onDelete,
  onExport,
}) => {
  const [isDeleting, setIsDeleting] = useState(false);

  if (!document) return null;

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this document? This action cannot be undone.')) {
      return;
    }

    setIsDeleting(true);
    try {
      await onDelete(document);
      onClose();
    } catch (error) {
      console.error('Failed to delete document:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  const getStatusColor = (status: Document['status']) => {
    switch (status) {
      case 'ready':
        return 'text-green-600 bg-green-100';
      case 'processing':
        return 'text-yellow-600 bg-yellow-100';
      case 'failed':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={document.title}
      size="large"
    >
      <div className="space-y-6">
        {/* Document Header */}
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">{document.title}</h2>
            <div className="flex items-center space-x-4 mt-2">
              <span
                className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                  document.status
                )}`}
              >
                {document.status}
              </span>
              <span className="text-sm text-gray-500">
                Created {formatDate(document.createdAt)}
              </span>
              {document.updatedAt && (
                <span className="text-sm text-gray-500">
                  Updated {formatDate(document.updatedAt)}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Document Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-sm text-gray-600">Steps</div>
            <div className="text-2xl font-semibold text-gray-900">
              {document.steps.length}
            </div>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-sm text-gray-600">Screenshots</div>
            <div className="text-2xl font-semibold text-gray-900">
              {document.screenshots.length}
            </div>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-sm text-gray-600">Duration</div>
            <div className="text-2xl font-semibold text-gray-900">
              {document.duration}s
            </div>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-sm text-gray-600">Language</div>
            <div className="text-2xl font-semibold text-gray-900">
              {document.language}
            </div>
          </div>
        </div>

        {/* Document Content Preview */}
        {document.steps.length > 0 && (
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Document Steps</h3>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {document.steps.slice(0, 5).map((step, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-3">
                  <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-blue-600 text-sm font-medium">
                        {index + 1}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-900">{step.description}</p>
                      {step.screenshot && (
                        <div className="mt-2">
                          <img
                            src={step.screenshot}
                            alt={`Step ${index + 1}`}
                            className="w-full h-32 object-cover rounded"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {document.steps.length > 5 && (
                <div className="text-center py-2">
                  <p className="text-sm text-gray-500">
                    + {document.steps.length - 5} more steps
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Screenshots Gallery */}
        {document.screenshots.length > 0 && (
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">Screenshots</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {document.screenshots.slice(0, 8).map((screenshot, index) => (
                <div key={index} className="relative group">
                  <img
                    src={screenshot}
                    alt={`Screenshot ${index + 1}`}
                    className="w-full h-24 object-cover rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                  />
                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all rounded-lg flex items-center justify-center">
                    <span className="text-white opacity-0 group-hover:opacity-100 transition-opacity">
                      View
                    </span>
                  </div>
                </div>
              ))}
              {document.screenshots.length > 8 && (
                <div className="relative">
                  <div className="w-full h-24 bg-gray-200 rounded-lg flex items-center justify-center">
                    <span className="text-gray-600">
                      +{document.screenshots.length - 8} more
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-200">
          <div className="flex items-center space-x-3">
            <Button
              variant="outline"
              onClick={() => onEdit(document)}
            >
              Edit
            </Button>
            <Button
              variant="outline"
              onClick={() => onExport(document)}
            >
              Export
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                // This would implement a share functionality
                alert('Share functionality would be implemented here');
              }}
            >
              Share
            </Button>
          </div>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default DocumentPreview;