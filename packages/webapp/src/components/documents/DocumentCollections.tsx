import React, { useState, useMemo } from 'react';
import { Document, Folder, Tag } from '../../types';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card } from '../ui/Card';
import { Select } from '../ui/Select';
import {
  Collection,
  Plus,
  Grid,
  List,
  Calendar,
  User,
  Folder as FolderIcon,
  Tag as TagIcon,
  Filter,
  SortAsc,
  Search,
  X,
  ChevronDown,
  MoreHorizontal
} from 'lucide-react';

interface CollectionGroup {
  id: string;
  name: string;
  description: string;
  type: 'manual' | 'smart' | 'dynamic';
  icon: React.ReactNode;
  color: string;
  documents: Document[];
  criteria?: CollectionCriteria;
}

interface CollectionCriteria {
  folderIds?: string[];
  tagIds?: string[];
  dateRange?: { start: Date; end: Date };
  status?: string[];
  language?: string[];
  searchQuery?: string;
}

interface DocumentCollectionsProps {
  documents: Document[];
  folders: Folder[];
  tags: Tag[];
  onCreateCollection: (collection: Omit<CollectionGroup, 'id' | 'documents'>) => void;
  onUpdateCollection: (collectionId: string, updates: Partial<CollectionGroup>) => void;
  onDeleteCollection: (collectionId: string) => void;
  onExportCollection: (collectionId: string) => void;
}

const DocumentCollections: React.FC<DocumentCollectionsProps> = ({
  documents,
  folders,
  tags,
  onCreateCollection,
  onUpdateCollection,
  onDeleteCollection,
  onExportCollection,
}) => {
  const [collections, setCollections] = useState<CollectionGroup[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newCollection, setNewCollection] = useState({
    name: '',
    description: '',
    type: 'manual' as 'manual' | 'smart' | 'dynamic',
    criteria: {} as CollectionCriteria,
  });
  const [selectedCollection, setSelectedCollection] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'size'>('name');
  const [filterBy, setFilterBy] = useState<'all' | 'manual' | 'smart' | 'dynamic'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Predefined smart collections
  const smartCollections: Omit<CollectionGroup, 'id'>[] = useMemo(() => [
    {
      name: 'All Documents',
      description: 'Every document in your library',
      type: 'smart',
      icon: <Collection className="h-5 w-5" />,
      color: '#3B82F6',
      documents,
    },
    {
      name: 'Recent Documents',
      description: 'Documents from the last 30 days',
      type: 'smart',
      icon: <Calendar className="h-5 w-5" />,
      color: '#10B981',
      documents: documents.filter(doc => {
        const docDate = new Date(doc.createdAt);
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        return docDate > thirtyDaysAgo;
      }),
    },
    {
      name: 'Uncategorized',
      description: 'Documents not in any folder',
      type: 'smart',
      icon: <FolderIcon className="h-5 w-5" />,
      color: '#F59E0B',
      documents: documents.filter(doc => !doc.folderId),
    },
    {
      name: 'Ready Documents',
      description: 'Documents that are ready for use',
      type: 'smart',
      icon: <Grid className="h-5 w-5" />,
      color: '#10B981',
      documents: documents.filter(doc => doc.status === 'ready'),
    },
    {
      name: 'Processing',
      description: 'Documents currently being processed',
      type: 'smart',
      icon: <List className="h-5 w-5" />,
      color: '#F59E0B',
      documents: documents.filter(doc => doc.status === 'processing'),
    },
  ], [documents]);

  // Filter and sort collections
  const filteredCollections = useMemo(() => {
    let filtered = [...collections, ...smartCollections.map((col, index) => ({
      ...col,
      id: `smart-${index}`,
    }))];

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(col =>
        col.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        col.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply type filter
    if (filterBy !== 'all') {
      filtered = filtered.filter(col => col.type === filterBy);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'date':
          return b.documents.length - a.documents.length; // Sort by document count as proxy for date
        case 'size':
          return b.documents.length - a.documents.length;
        default:
          return 0;
      }
    });

    return filtered;
  }, [collections, smartCollections, searchQuery, filterBy, sortBy]);

  const handleCreateCollection = () => {
    if (!newCollection.name.trim()) return;

    const collection: Omit<CollectionGroup, 'id' | 'documents'> = {
      name: newCollection.name,
      description: newCollection.description,
      type: newCollection.type,
      icon: <Collection className="h-5 w-5" />,
      color: '#8B5CF6',
      criteria: newCollection.criteria,
    };

    onCreateCollection(collection);
    setShowCreateModal(false);
    setNewCollection({
      name: '',
      description: '',
      type: 'manual',
      criteria: {},
    });
  };

  const addDocumentsToCollection = async (collectionId: string, documentIds: string[]) => {
    // This would implement adding documents to a collection
    console.log('Adding documents to collection:', collectionId, documentIds);
  };

  const removeDocumentFromCollection = async (collectionId: string, documentId: string) => {
    // This would implement removing a document from a collection
    console.log('Removing document from collection:', collectionId, documentId);
  };

  const getCollectionStats = (collection: CollectionGroup) => {
    const totalSize = collection.documents.reduce((sum, doc) => sum + (doc.screenshots.length * 100 + doc.steps.length * 10), 0);
    const avgProcessingTime = collection.documents.length > 0
      ? collection.documents.reduce((sum, doc) => sum + doc.duration, 0) / collection.documents.length
      : 0;

    return {
      documentCount: collection.documents.length,
      totalSize,
      avgProcessingTime: Math.round(avgProcessingTime),
    };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Collections</h2>
          <p className="text-gray-600 mt-1">
            Organize your documents into custom collections and smart groups
          </p>
        </div>
        <Button onClick={() => setShowCreateModal(true)}>
          <Plus className="h-4 w-4 mr-2" />
          New Collection
        </Button>
      </div>

      {/* Controls */}
      <div className="flex items-center space-x-4 bg-white p-4 rounded-lg border border-gray-200">
        <div className="flex items-center space-x-2 flex-1">
          <Search className="h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search collections..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1"
          />
        </div>

        <div className="flex items-center space-x-2">
          <Filter className="h-4 w-4 text-gray-400" />
          <Select value={filterBy} onValueChange={(value: any) => setFilterBy(value)}>
            <option value="all">All Types</option>
            <option value="manual">Manual</option>
            <option value="smart">Smart</option>
            <option value="dynamic">Dynamic</option>
          </Select>
        </div>

        <div className="flex items-center space-x-2">
          <SortAsc className="h-4 w-4 text-gray-400" />
          <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
            <option value="name">Sort by Name</option>
            <option value="date">Sort by Date</option>
            <option value="size">Sort by Size</option>
          </Select>
        </div>

        <div className="flex items-center space-x-2 border-l pl-4">
          <Button
            variant={viewMode === 'grid' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('grid')}
          >
            <Grid className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'list' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('list')}
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Collections Grid */}
      {filteredCollections.length === 0 ? (
        <div className="text-center py-12">
          <Collection className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No collections found</h3>
          <p className="text-gray-600 mb-6">
            {searchQuery ? 'Try adjusting your search terms.' : 'Create your first collection to get started.'}
          </p>
          <Button onClick={() => setShowCreateModal(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Create Collection
          </Button>
        </div>
      ) : (
        <div className={
          viewMode === 'grid'
            ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
            : 'space-y-4'
        }>
          {filteredCollections.map((collection) => {
            const stats = getCollectionStats(collection);
            const isSelected = selectedCollection === collection.id;

            return (
              <Card
                key={collection.id}
                className={`cursor-pointer transition-all hover:shadow-md ${
                  isSelected ? 'ring-2 ring-blue-500 border-blue-200' : ''
                }`}
                onClick={() => setSelectedCollection(isSelected ? null : collection.id)}
              >
                <div className="p-6">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div
                        className="p-2 rounded-lg"
                        style={{ backgroundColor: `${collection.color}20` }}
                      >
                        <div style={{ color: collection.color }}>
                          {collection.icon}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-medium text-gray-900 truncate">
                          {collection.name}
                        </h3>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                            {collection.type}
                          </span>
                          {collection.type === 'smart' && (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              Auto-updated
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1">
                      {collection.type !== 'smart' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            onExportCollection(collection.id);
                          }}
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                    {collection.description}
                  </p>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-gray-900">
                        {stats.documentCount}
                      </div>
                      <div className="text-xs text-gray-500">Documents</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-gray-900">
                        {Math.round(stats.totalSize / 1024)}KB
                      </div>
                      <div className="text-xs text-gray-500">Size</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-gray-900">
                        {stats.avgProcessingTime}s
                      </div>
                      <div className="text-xs text-gray-500">Avg Time</div>
                    </div>
                  </div>

                  {/* Preview */}
                  {collection.documents.length > 0 && (
                    <div className="border-t pt-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700">Preview</span>
                        <span className="text-xs text-gray-500">
                          {Math.min(collection.documents.length, 3)} of {collection.documents.length}
                        </span>
                      </div>
                      <div className="space-y-2">
                        {collection.documents.slice(0, 3).map((doc) => (
                          <div key={doc.id} className="flex items-center space-x-2 text-sm">
                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                            <span className="text-gray-700 truncate flex-1">
                              {doc.title}
                            </span>
                            <span className="text-xs text-gray-500">
                              {new Date(doc.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        ))}
                        {collection.documents.length > 3 && (
                          <div className="text-xs text-gray-500">
                            +{collection.documents.length - 3} more documents
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  {isSelected && collection.type !== 'smart' && (
                    <div className="mt-4 pt-4 border-t flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={(e) => {
                          e.stopPropagation();
                          // This would open a modal to add documents
                          alert('Add documents to collection');
                        }}
                      >
                        <Plus className="h-3 w-3 mr-1" />
                        Add Documents
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          onExportCollection(collection.id);
                        }}
                      >
                        Export
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create Collection Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">Create New Collection</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowCreateModal(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Collection Name
                </label>
                <Input
                  value={newCollection.name}
                  onChange={(e) => setNewCollection(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter collection name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <Input
                  value={newCollection.description}
                  onChange={(e) => setNewCollection(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Enter description"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Collection Type
                </label>
                <Select
                  value={newCollection.type}
                  onValueChange={(value: any) => setNewCollection(prev => ({ ...prev, type: value }))}
                >
                  <option value="manual">Manual - Add documents manually</option>
                  <option value="dynamic">Dynamic - Based on criteria</option>
                </Select>
              </div>

              {newCollection.type === 'dynamic' && (
                <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
                  <h4 className="text-sm font-medium text-gray-700">Collection Criteria</h4>
                  {/* This would expand to include criteria selection */}
                  <p className="text-sm text-gray-500">Dynamic criteria would be configured here</p>
                </div>
              )}

              <div className="flex justify-end space-x-3 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateCollection}
                  disabled={!newCollection.name.trim()}
                >
                  Create Collection
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentCollections;