import React, { useState } from 'react';
import { Folder } from '../../types';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { MoreHorizontal, Plus, Edit, Trash2, Folder as FolderIcon, FolderOpen } from 'lucide-react';

interface FolderTreeProps {
  folders: Folder[];
  selectedFolderId: string | null;
  onFolderSelect: (folder: Folder) => void;
  onFolderCreate: (name: string, parentId?: string) => void;
  onFolderUpdate: (folderId: string, updates: Partial<Folder>) => void;
  onFolderDelete: (folderId: string) => void;
}

const FolderTree: React.FC<FolderTreeProps> = ({
  folders,
  selectedFolderId,
  onFolderSelect,
  onFolderCreate,
  onFolderUpdate,
  onFolderDelete,
}) => {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());
  const [editingFolderId, setEditingFolderId] = useState<string | null>(null);
  const [editingFolderName, setEditingFolderName] = useState('');
  const [showCreateInput, setShowCreateInput] = useState<string | null>(null);
  const [newFolderName, setNewFolderName] = useState('');

  const toggleFolder = (folderId: string) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(folderId)) {
      newExpanded.delete(folderId);
    } else {
      newExpanded.add(folderId);
    }
    setExpandedFolders(newExpanded);
  };

  const handleFolderEdit = (folder: Folder) => {
    setEditingFolderId(folder.id);
    setEditingFolderName(folder.name);
  };

  const handleFolderUpdate = () => {
    if (editingFolderId && editingFolderName.trim()) {
      onFolderUpdate(editingFolderId, { name: editingFolderName.trim() });
      setEditingFolderId(null);
      setEditingFolderName('');
    }
  };

  const handleFolderDelete = (folderId: string) => {
    if (confirm('Are you sure you want to delete this folder? Documents in this folder will be moved to Uncategorized.')) {
      onFolderDelete(folderId);
    }
  };

  const handleCreateFolder = (parentId?: string) => {
    if (newFolderName.trim()) {
      onFolderCreate(newFolderName.trim(), parentId);
      setNewFolderName('');
      setShowCreateInput(null);
      if (parentId) {
        setExpandedFolders(new Set(expandedFolders).add(parentId));
      }
    }
  };

  const renderFolder = (folder: Folder, level = 0) => {
    const hasChildren = folders.filter(f => f.parentId === folder.id).length > 0;
    const isExpanded = expandedFolders.has(folder.id);
    const isSelected = selectedFolderId === folder.id;

    return (
      <div key={folder.id}>
        <div
          className={`flex items-center justify-between p-2 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors ${
            isSelected ? 'bg-blue-50 border border-blue-200' : ''
          }`}
          style={{ paddingLeft: `${level * 16 + 8}px` }}
          onClick={() => onFolderSelect(folder)}
        >
          <div className="flex items-center space-x-2 flex-1">
            {hasChildren && (
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFolder(folder.id);
                }}
                className="p-1 h-4 w-4"
              >
                {isExpanded ? '▼' : '▶'}
              </Button>
            )}
            {!hasChildren && <div className="w-4 h-4" />}
            {isExpanded ? (
              <FolderOpen className="h-4 w-4 text-blue-600" />
            ) : (
              <FolderIcon className="h-4 w-4 text-blue-600" />
            )}
            {editingFolderId === folder.id ? (
              <Input
                value={editingFolderName}
                onChange={(e) => setEditingFolderName(e.target.value)}
                onBlur={handleFolderUpdate}
                onKeyPress={(e) => e.key === 'Enter' && handleFolderUpdate()}
                className="flex-1 text-sm"
                autoFocus
              />
            ) : (
              <span className="text-sm font-medium text-gray-900 flex-1">
                {folder.name}
              </span>
            )}
          </div>

          {editingFolderId !== folder.id && (
            <div className="flex items-center space-x-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowCreateInput(folder.id);
                  setNewFolderName('');
                }}
                className="p-1"
              >
                <Plus className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  handleFolderEdit(folder);
                }}
                className="p-1"
              >
                <Edit className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  handleFolderDelete(folder.id);
                }}
                className="p-1 text-red-600 hover:text-red-700"
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          )}
        </div>

        {showCreateInput === folder.id && (
          <div className="flex items-center space-x-2 p-2" style={{ paddingLeft: `${level * 16 + 24}px` }}>
            <Input
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="New folder name"
              className="flex-1 text-sm"
              autoFocus
              onKeyPress={(e) => e.key === 'Enter' && handleCreateFolder(folder.id)}
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleCreateFolder(folder.id)}
            >
              Add
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowCreateInput(null)}
            >
              Cancel
            </Button>
          </div>
        )}

        {hasChildren && isExpanded && (
          <div>
            {folders
              .filter(f => f.parentId === folder.id)
              .map(childFolder => renderFolder(childFolder, level + 1))}
          </div>
        )}
      </div>
    );
  };

  const rootFolders = folders.filter(f => !f.parentId);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-gray-900">Folders</h3>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowCreateInput('root')}
        >
          <Plus className="h-4 w-4 mr-1" />
          New Folder
        </Button>
      </div>

      {showCreateInput === 'root' && (
        <div className="flex items-center space-x-2 p-2">
          <Input
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            placeholder="New folder name"
            className="flex-1 text-sm"
            autoFocus
            onKeyPress={(e) => e.key === 'Enter' && handleCreateFolder()}
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleCreateFolder()}
          >
            Add
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowCreateInput(null)}
          >
            Cancel
          </Button>
        </div>
      )}

      {rootFolders.length === 0 ? (
        <div className="text-center py-8">
          <FolderIcon className="h-12 w-12 text-gray-400 mx-auto mb-2" />
          <p className="text-gray-500 text-sm">No folders yet</p>
          <p className="text-gray-400 text-xs mt-1">Create folders to organize your documents</p>
        </div>
      ) : (
        <div className="space-y-1">
          {/* Uncategorized folder */}
          <div
            className={`flex items-center justify-between p-2 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors ${
              selectedFolderId === null ? 'bg-blue-50 border border-blue-200' : ''
            }`}
            onClick={() => onFolderSelect({ id: '', name: 'Uncategorized', parentId: null, createdAt: new Date() } as Folder)}
          >
            <div className="flex items-center space-x-2 flex-1">
              <FolderIcon className="h-4 w-4 text-gray-600" />
              <span className="text-sm font-medium text-gray-700">Uncategorized</span>
            </div>
          </div>

          {rootFolders.map(folder => renderFolder(folder))}
        </div>
      )}
    </div>
  );
};

export default FolderTree;