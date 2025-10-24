import React, { useState, useCallback } from 'react';
import { Tag } from '../../types';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { X, Plus, Hash, Edit } from 'lucide-react';

interface TagsManagerProps {
  tags: Tag[];
  selectedTags: string[];
  onTagSelect: (tagId: string) => void;
  onTagDeselect: (tagId: string) => void;
  onTagCreate: (name: string, color?: string) => void;
  onTagUpdate: (tagId: string, updates: Partial<Tag>) => void;
  onTagDelete: (tagId: string) => void;
  showCreate?: boolean;
}

const TagsManager: React.FC<TagsManagerProps> = ({
  tags,
  selectedTags,
  onTagSelect,
  onTagDeselect,
  onTagCreate,
  onTagUpdate,
  onTagDelete,
  showCreate = true,
}) => {
  const [newTagName, setNewTagName] = useState('');
  const [editingTagId, setEditingTagId] = useState<string | null>(null);
  const [editingTagName, setEditingTagName] = useState('');
  const [editingTagColor, setEditingTagColor] = useState('');

  const handleCreateTag = useCallback(() => {
    if (newTagName.trim()) {
      onTagCreate(newTagName.trim());
      setNewTagName('');
    }
  }, [newTagName, onTagCreate]);

  const handleTagEdit = useCallback((tag: Tag) => {
    setEditingTagId(tag.id);
    setEditingTagName(tag.name);
    setEditingTagColor(tag.color || '#3B82F6');
  }, []);

  const handleTagUpdate = useCallback(() => {
    if (editingTagId && editingTagName.trim()) {
      onTagUpdate(editingTagId, {
        name: editingTagName.trim(),
        color: editingTagColor,
      });
      setEditingTagId(null);
      setEditingTagName('');
      setEditingTagColor('');
    }
  }, [editingTagId, editingTagName, editingTagColor, onTagUpdate]);

  const handleTagDelete = useCallback((tagId: string) => {
    if (confirm('Are you sure you want to delete this tag? It will be removed from all documents.')) {
      onTagDelete(tagId);
    }
  }, [onTagDelete]);

  const toggleTagSelection = useCallback((tagId: string) => {
    if (selectedTags.includes(tagId)) {
      onTagDeselect(tagId);
    } else {
      onTagSelect(tagId);
    }
  }, [selectedTags, onTagSelect, onTagDeselect]);

  const tagColors = [
    '#3B82F6', // blue
    '#10B981', // green
    '#F59E0B', // yellow
    '#EF4444', // red
    '#8B5CF6', // purple
    '#EC4899', // pink
    '#06B6D4', // cyan
    '#84CC16', // lime
    '#F97316', // orange
    '#6B7280', // gray
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-medium text-gray-900">Tags</h3>
        {showCreate && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setNewTagName('')}
          >
            <Plus className="h-4 w-4 mr-1" />
            New Tag
          </Button>
        )}
      </div>

      {showCreate && newTagName !== null && (
        <div className="flex items-center space-x-2">
          <Input
            value={newTagName}
            onChange={(e) => setNewTagName(e.target.value)}
            placeholder="Enter tag name"
            className="flex-1"
            onKeyPress={(e) => e.key === 'Enter' && handleCreateTag()}
          />
          <Button
            variant="outline"
            size="sm"
            onClick={handleCreateTag}
            disabled={!newTagName.trim()}
          >
            Add
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setNewTagName('')}
          >
            Cancel
          </Button>
        </div>
      )}

      {tags.length === 0 ? (
        <div className="text-center py-8">
          <Hash className="h-12 w-12 text-gray-400 mx-auto mb-2" />
          <p className="text-gray-500 text-sm">No tags yet</p>
          <p className="text-gray-400 text-xs mt-1">Create tags to categorize your documents</p>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Selected Tags */}
          {selectedTags.length > 0 && (
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">Selected Tags</p>
              <div className="flex flex-wrap gap-2">
                {tags
                  .filter(tag => selectedTags.includes(tag.id))
                  .map(tag => (
                    <div
                      key={tag.id}
                      className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium text-white cursor-pointer hover:opacity-90 transition-opacity`}
                      style={{ backgroundColor: tag.color || '#3B82F6' }}
                      onClick={() => toggleTagSelection(tag.id)}
                    >
                      <span>{tag.name}</span>
                      <X className="h-3 w-3 ml-1" />
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* All Tags */}
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">All Tags</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {tags.map(tag => (
                <div key={tag.id}>
                  {editingTagId === tag.id ? (
                    <div className="space-y-2 p-2 border border-gray-200 rounded-lg">
                      <Input
                        value={editingTagName}
                        onChange={(e) => setEditingTagName(e.target.value)}
                        placeholder="Tag name"
                        className="text-sm"
                        autoFocus
                      />
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-gray-500">Color:</span>
                        <div className="flex space-x-1">
                          {tagColors.map(color => (
                            <button
                              key={color}
                              className={`w-4 h-4 rounded-full border-2 ${
                                editingTagColor === color ? 'border-gray-900' : 'border-gray-300'
                              }`}
                              style={{ backgroundColor: color }}
                              onClick={() => setEditingTagColor(color)}
                            />
                          ))}
                        </div>
                      </div>
                      <div className="flex space-x-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleTagUpdate}
                          disabled={!editingTagName.trim()}
                          className="flex-1 text-xs"
                        >
                          Save
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingTagId(null)}
                          className="flex-1 text-xs"
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div
                      className={`flex items-center justify-between p-2 border rounded-lg cursor-pointer hover:shadow-sm transition-all ${
                        selectedTags.includes(tag.id)
                          ? 'border-blue-300 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => toggleTagSelection(tag.id)}
                    >
                      <div className="flex items-center space-x-2">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: tag.color || '#3B82F6' }}
                        />
                        <span className="text-sm font-medium text-gray-900">
                          {tag.name}
                        </span>
                        <span className="text-xs text-gray-500">
                          ({tag.documentCount || 0})
                        </span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleTagEdit(tag);
                          }}
                          className="p-1 h-4 w-4"
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleTagDelete(tag.id);
                          }}
                          className="p-1 h-4 w-4 text-red-600 hover:text-red-700"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TagsManager;