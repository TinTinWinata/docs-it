import React, { useState, useEffect } from 'react';
import { Document, Folder, Tag } from '../../types';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Lightbulb, FolderPlus, Tag, Clock, Users, FileText, ArrowRight } from 'lucide-react';

interface SmartOrganizationSuggestionsProps {
  documents: Document[];
  folders: Folder[];
  tags: Tag[];
  onCreateFolder: (name: string) => void;
  onCreateTag: (name: string, color?: string) => void;
  onOrganizeDocuments: (documentIds: string[], organization: { folderId?: string; tagIds?: string[] }) => void;
}

interface Suggestion {
  id: string;
  type: 'folder' | 'tag' | 'pattern' | 'cleanup';
  title: string;
  description: string;
  confidence: number;
  documents: Document[];
  action: () => void;
}

const SmartOrganizationSuggestions: React.FC<SmartOrganizationSuggestionsProps> = ({
  documents,
  folders,
  tags,
  onCreateFolder,
  onCreateTag,
  onOrganizeDocuments,
}) => {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Analyze documents and generate suggestions
  const generateSuggestions = async () => {
    setIsAnalyzing(true);

    // Simulate analysis time
    await new Promise(resolve => setTimeout(resolve, 1000));

    const newSuggestions: Suggestion[] = [];

    // Suggestion 1: Documents without folders
    const unorganizedDocs = documents.filter(doc => !doc.folderId);
    if (unorganizedDocs.length > 3) {
      newSuggestions.push({
        id: 'unorganized',
        type: 'folder',
        title: 'Organize Uncategorized Documents',
        description: `${unorganizedDocs.length} documents are not in any folder`,
        confidence: 0.9,
        documents: unorganizedDocs.slice(0, 5),
        action: () => {
          const folderName = prompt('Enter folder name for uncategorized documents:', 'General');
          if (folderName) {
            onCreateFolder(folderName);
          }
        },
      });
    }

    // Suggestion 2: Date-based organization
    const recentDocs = documents.filter(doc => {
      const docDate = new Date(doc.createdAt);
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      return docDate > thirtyDaysAgo;
    });

    if (recentDocs.length > 5) {
      newSuggestions.push({
        id: 'recent',
        type: 'folder',
        title: 'Create Recent Documents Folder',
        description: `Organize ${recentDocs.length} documents from the last 30 days`,
        confidence: 0.8,
        documents: recentDocs.slice(0, 5),
        action: () => {
          onCreateFolder('Recent Documents');
        },
      });
    }

    // Suggestion 3: Tag suggestions based on document titles
    const documentTitles = documents.map(doc => doc.title.toLowerCase());
    const commonKeywords = extractCommonKeywords(documentTitles);

    commonKeywords.slice(0, 3).forEach(keyword => {
      const relatedDocs = documents.filter(doc =>
        doc.title.toLowerCase().includes(keyword)
      );

      if (relatedDocs.length >= 2) {
        newSuggestions.push({
          id: `keyword-${keyword}`,
          type: 'tag',
          title: `Create Tag: "${keyword}"`,
          description: `${relatedDocs.length} documents contain this keyword`,
          confidence: 0.7,
          documents: relatedDocs.slice(0, 5),
          action: () => {
            onCreateTag(keyword, getRandomColor());
          },
        });
      }
    });

    // Suggestion 4: Language-based organization
    const languageGroups = groupByLanguage(documents);
    Object.entries(languageGroups).forEach(([language, docs]) => {
      if (docs.length >= 3) {
        newSuggestions.push({
          id: `language-${language}`,
          type: 'folder',
          title: `Create ${language} Folder`,
          description: `${docs.length} documents are in ${language}`,
          confidence: 0.85,
          documents: docs.slice(0, 5),
          action: () => {
            onCreateFolder(`${language} Documents`);
          },
        });
      }
    });

    // Suggestion 5: Cleanup old/unused folders
    const emptyFolders = folders.filter(folder =>
      !documents.some(doc => doc.folderId === folder.id)
    );

    if (emptyFolders.length > 0) {
      newSuggestions.push({
        id: 'cleanup',
        type: 'cleanup',
        title: 'Remove Empty Folders',
        description: `${emptyFolders.length} folders are empty`,
        confidence: 0.6,
        documents: [],
        action: () => {
          if (confirm(`Remove ${emptyFolders.length} empty folders?`)) {
            // This would call API to delete empty folders
            alert('Empty folders would be removed');
          }
        },
      });
    }

    // Suggestion 6: Large document collections
    const largeCollections = folders
      .map(folder => ({
        folder,
        count: documents.filter(doc => doc.folderId === folder.id).length,
      }))
      .filter(item => item.count > 10);

    largeCollections.forEach(item => {
      newSuggestions.push({
        id: `large-collection-${item.folder.id}`,
        type: 'pattern',
        title: `Subfolder Suggestion for ${item.folder.name}`,
        description: `${item.count} documents in this folder - consider subfolders`,
        confidence: 0.75,
        documents: documents
          .filter(doc => doc.folderId === item.folder.id)
          .slice(0, 5),
        action: () => {
          alert(`Would suggest creating subfolders for ${item.folder.name}`);
        },
      });
    });

    // Sort by confidence and limit to top suggestions
    setSuggestions(
      newSuggestions
        .sort((a, b) => b.confidence - a.confidence)
        .slice(0, 6)
    );

    setIsAnalyzing(false);
  };

  // Helper functions
  const extractCommonKeywords = (titles: string[]): string[] => {
    const words = titles.flatMap(title => title.split(/\s+/));
    const wordCount = new Map<string, number>();

    words.forEach(word => {
      if (word.length > 3) {
        wordCount.set(word, (wordCount.get(word) || 0) + 1);
      }
    });

    return Array.from(wordCount.entries())
      .filter(([_, count]) => count >= 2)
      .map(([word]) => word)
      .sort((a, b) => b.length - a.length);
  };

  const groupByLanguage = (docs: Document[]): Record<string, Document[]> => {
    return docs.reduce((groups, doc) => {
      const language = doc.language || 'Unknown';
      if (!groups[language]) {
        groups[language] = [];
      }
      groups[language].push(doc);
      return groups;
    }, {} as Record<string, Document[]>);
  };

  const getRandomColor = (): string => {
    const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  useEffect(() => {
    generateSuggestions();
  }, [documents, folders, tags]);

  const getSuggestionIcon = (type: Suggestion['type']) => {
    switch (type) {
      case 'folder':
        return <FolderPlus className="h-5 w-5" />;
      case 'tag':
        return <Tag className="h-5 w-5" />;
      case 'pattern':
        return <FileText className="h-5 w-5" />;
      case 'cleanup':
        return <Users className="h-5 w-5" />;
      default:
        return <Lightbulb className="h-5 w-5" />;
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-600';
    if (confidence >= 0.6) return 'text-yellow-600';
    return 'text-gray-600';
  };

  const applySuggestion = (suggestion: Suggestion) => {
    suggestion.action();
    // Regenerate suggestions after applying one
    setTimeout(generateSuggestions, 500);
  };

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <Lightbulb className="h-5 w-5 text-yellow-500" />
          <h3 className="text-lg font-medium text-gray-900">Smart Organization Suggestions</h3>
          <span className="text-sm text-gray-500">AI-powered organization tips</span>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={generateSuggestions}
          disabled={isAnalyzing}
        >
          {isAnalyzing ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500 mr-2"></div>
              Analyzing...
            </>
          ) : (
            <>
              <Clock className="h-4 w-4 mr-2" />
              Refresh
            </>
          )}
        </Button>
      </div>

      {suggestions.length === 0 ? (
        <div className="text-center py-8">
          <Lightbulb className="h-12 w-12 text-gray-400 mx-auto mb-2" />
          <p className="text-gray-500">No suggestions available</p>
          <p className="text-gray-400 text-sm mt-1">
            Add more documents to get smart organization suggestions
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {suggestions.map((suggestion) => (
            <div
              key={suggestion.id}
              className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3 flex-1">
                  <div className="flex-shrink-0 p-2 bg-blue-50 rounded-lg">
                    {getSuggestionIcon(suggestion.type)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <h4 className="text-sm font-medium text-gray-900">
                        {suggestion.title}
                      </h4>
                      <span className={`text-xs font-medium ${getConfidenceColor(suggestion.confidence)}`}>
                        {Math.round(suggestion.confidence * 100)}% match
                      </span>
                    </div>

                    <p className="text-sm text-gray-600 mb-3">
                      {suggestion.description}
                    </p>

                    {suggestion.documents.length > 0 && (
                      <div className="mb-3">
                        <p className="text-xs text-gray-500 mb-2">Affected documents:</p>
                        <div className="space-y-1">
                          {suggestion.documents.map((doc) => (
                            <div key={doc.id} className="text-xs text-gray-600 flex items-center">
                              <FileText className="h-3 w-3 mr-1" />
                              {doc.title}
                            </div>
                          ))}
                          {suggestion.documents.length < suggestion.documents.length && (
                            <div className="text-xs text-gray-400">
                              +{suggestion.documents.length - suggestion.documents.length} more...
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => applySuggestion(suggestion)}
                  >
                    Apply
                    <ArrowRight className="h-3 w-3 ml-1" />
                  </Button>
                </div>
              </div>
            </div>
          ))}

          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Lightbulb className="h-4 w-4" />
              <span>
                Suggestions are generated based on your document patterns and are updated automatically
              </span>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};

export default SmartOrganizationSuggestions;