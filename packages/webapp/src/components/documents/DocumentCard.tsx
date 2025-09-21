import React, { useState } from 'react';
import { Document, ViewMode } from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { MoreHorizontal, Edit, Download, Trash2, Eye } from 'lucide-react';

interface DocumentCardProps {
  document: Document;
  viewMode: ViewMode;
  onSelect: (document: Document) => void;
  onEdit: (document: Document) => void;
  onDelete: (document: Document) => void;
  onExport: (document: Document) => void;
  onBulkSelect?: (documentId: string, isSelected: boolean) => void;
  isSelected?: boolean;
  showBulkActions?: boolean;
}

const DocumentCard: React.FC<DocumentCardProps> = ({
  document,
  viewMode,
  onSelect,
  onEdit,
  onDelete,
  onExport,
  onBulkSelect,
  isSelected = false,
  showBulkActions = false,
}) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(false);

  const getStatusColor = (status: Document['status']) => {
    switch (status) {
      case 'draft':
        return 'bg-gray-100 text-gray-800';
      case 'processing':
        return 'bg-blue-100 text-blue-800';
      case 'ready':
        return 'bg-green-100 text-green-800';
      case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: Document['status']) => {
    switch (status) {
      case 'draft':
        return '📝';
      case 'processing':
        return '⚙️';
      case 'ready':
        return '✅';
      case 'failed':
        return '❌';
      default:
        return '📄';
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(date));
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this document?')) {
      return;
    }

    setIsDeleting(true);
    try {
      await onDelete(document);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleQuickAction = (action: string, e: React.MouseEvent) => {
    e.stopPropagation();
    switch (action) {
      case 'view':
        onSelect(document);
        break;
      case 'edit':
        onEdit(document);
        break;
      case 'delete':
        handleDelete();
        break;
      case 'export':
        onExport(document);
        break;
      default:
        break;
    }
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    if (onBulkSelect) {
      onBulkSelect(document.id, e.target.checked);
    }
  };

  const handleCardClick = (e: React.MouseEvent) => {
    if (showBulkActions || (e.target as HTMLElement).closest('input[type="checkbox"]')) {
      return;
    }
    onSelect(document);
  };

  const QuickActionsMenu = () => (
    <div className="absolute right-2 top-2 z-10">
      <div className="relative">
        <Button
          variant="ghost"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            setShowQuickActions(!showQuickActions);
          }}
          className="p-1"
        >
          <MoreHorizontal className="h-4 w-4" />
        </Button>

        {showQuickActions && (
          <div className="absolute right-0 mt-1 w-48 bg-white rounded-md shadow-lg border border-gray-200 py-1 z-20">
            <button
              onClick={(e) => handleQuickAction('view', e)}
              className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
            >
              <Eye className="h-4 w-4 mr-2" />
              View Details
            </button>
            <button
              onClick={(e) => handleQuickAction('edit', e)}
              className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
            >
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </button>
            <button
              onClick={(e) => handleQuickAction('export', e)}
              className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
            >
              <Download className="h-4 w-4 mr-2" />
              Export
            </button>
            <hr className="my-1" />
            <button
              onClick={(e) => handleQuickAction('delete', e)}
              className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );

  const getDensityClasses = () => {
    switch (viewMode.density) {
      case 'compact':
        return 'p-3 space-y-2';
      case 'spacious':
        return 'p-6 space-y-4';
      default:
        return 'p-4 space-y-3';
    }
  };

  if (viewMode.type === 'list') {
    return (
      <Card className={`hover:shadow-md transition-shadow cursor-pointer relative ${getDensityClasses()}`}
            onMouseLeave={() => setShowQuickActions(false)}
            onClick={handleCardClick}>

        {/* Checkbox for bulk selection */}
        {(showBulkActions || isSelected) && (
          <div className="absolute left-2 top-1/2 transform -translate-y-1/2 z-20">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={handleCheckboxChange}
              className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        )}

        <QuickActionsMenu />

        <div className="flex items-center justify-between pr-12">
          <div className="flex-1 min-w-0 pl-8"> {/* Add padding for checkbox */}
            <div className="flex items-center space-x-3">
              <h3 className="text-lg font-medium text-gray-900 truncate">
                {document.title}
              </h3>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(document.status)}`}>
                {getStatusIcon(document.status)} {document.status}
              </span>
            </div>
            <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
              <span className="flex items-center">
                <span className="mr-1">📝</span>
                {document.steps.length} steps
              </span>
              <span className="flex items-center">
                <span className="mr-1">📸</span>
                {document.screenshots.length} screenshots
              </span>
              <span className="flex items-center">
                <span className="mr-1">⏱️</span>
                {document.duration}s
              </span>
              <span className="flex items-center">
                <span className="mr-1">🌐</span>
                {document.language}
              </span>
              <span className="flex items-center">
                <span className="mr-1">📅</span>
                {formatDate(document.createdAt)}
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onSelect(document);
              }}
            >
              View
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(document);
              }}
            >
              Edit
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className={`hover:shadow-md transition-shadow cursor-pointer relative ${getDensityClasses()}`}
          onClick={handleCardClick}
          onMouseLeave={() => setShowQuickActions(false)}>

      {/* Checkbox for bulk selection */}
      {(showBulkActions || isSelected) && (
        <div className="absolute left-2 top-2 z-20">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={handleCheckboxChange}
            className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      <QuickActionsMenu />

      <div className="flex items-start justify-between mb-3 pr-10">
        <h3 className="text-lg font-medium text-gray-900 truncate flex-1 mr-2">
          {document.title}
        </h3>
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(document.status)} flex-shrink-0`}>
          {getStatusIcon(document.status)} {document.status}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm text-gray-500 mb-4">
        <div>
          <p className="font-medium">Steps</p>
          <p>{document.steps.length}</p>
        </div>
        <div>
          <p className="font-medium">Screenshots</p>
          <p>{document.screenshots.length}</p>
        </div>
        <div>
          <p className="font-medium">Duration</p>
          <p>{document.duration}s</p>
        </div>
        <div>
          <p className="font-medium">Language</p>
          <p>{document.language}</p>
        </div>
      </div>

      {/* Preview thumbnails */}
      {document.screenshots.length > 0 && (
        <div className="mb-4">
          <p className="text-sm font-medium text-gray-700 mb-2">Screenshots</p>
          <div className="grid grid-cols-3 gap-1">
            {document.screenshots.slice(0, 3).map((screenshot, index) => (
              <div
                key={screenshot.id || index}
                className="w-full h-16 bg-gray-200 rounded border border-gray-300 flex items-center justify-center"
              >
                {screenshot.url ? (
                  <img
                    src={screenshot.url}
                    alt={`Screenshot ${index + 1}`}
                    className="w-full h-full object-cover rounded"
                  />
                ) : (
                  <span className="text-xs text-gray-500">📷</span>
                )}
              </div>
            ))}
            {document.screenshots.length > 3 && (
              <div className="w-full h-16 bg-gray-100 rounded border border-gray-300 flex items-center justify-center">
                <span className="text-xs text-gray-500">
                  +{document.screenshots.length - 3}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="text-xs text-gray-400 mb-3">
        Created: {formatDate(document.createdAt)}
      </div>

      <div className="flex justify-between items-center pt-3 border-t border-gray-200">
        <div className="flex space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(document);
            }}
          >
            View
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(document);
            }}
          >
            Edit
          </Button>
        </div>
        <Button
          variant="destructive"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            handleDelete();
          }}
          disabled={isDeleting}
        >
          {isDeleting ? 'Deleting...' : 'Delete'}
        </Button>
      </div>
    </Card>
  );
};

export default DocumentCard;