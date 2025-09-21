import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { searchVariants } from '../../animations/faq';
import { useInView } from '../../hooks/useInView';
import { searchFAQ } from '../../data/faq';
import { FAQItem } from '../../data/faq';

interface FAQSearchProps {
  onSearch: (results: FAQItem[]) => void;
  onSearchChange?: (query: string) => void;
  className?: string;
}

const FAQSearch: React.FC<FAQSearchProps> = ({
  onSearch,
  onSearchChange,
  className = '',
}) => {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [ref, isInView] = useInView({ threshold: 0.1 });

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  // Perform search when debounced query changes
  useEffect(() => {
    if (debouncedQuery.trim() === '') {
      onSearch([]);
      return;
    }

    setIsSearching(true);

    try {
      const results = searchFAQ(debouncedQuery);
      onSearch(results);
    } catch (error) {
      console.error('Search error:', error);
      onSearch([]);
    } finally {
      setIsSearching(false);
    }
  }, [debouncedQuery, onSearch]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    onSearchChange?.(value);
  }, [onSearchChange]);

  const clearSearch = useCallback(() => {
    setQuery('');
    onSearchChange?.('');
    onSearch([]);
  }, [onSearch, onSearchChange]);

  return (
    <motion.div
      ref={ref as React.RefObject<HTMLDivElement>}
      variants={searchVariants}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      className={`relative ${className}`}
    >
      <div className="relative">
        {/* Search Icon */}
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <svg
            className="w-5 h-5 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>

        {/* Search Input */}
        <input
          type="text"
          value={query}
          onChange={handleInputChange}
          placeholder="Search FAQs..."
          className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
          aria-label="Search frequently asked questions"
          role="searchbox"
          aria-expanded={query.length > 0}
        />

        {/* Clear Button */}
        {query.length > 0 && (
          <button
            onClick={clearSearch}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Clear search"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
      </div>

      {/* Search Status */}
      {isSearching && (
        <div className="mt-2 text-sm text-gray-600">
          Searching...
        </div>
      )}

      {/* Search Help */}
      {!isSearching && query.length === 0 && (
        <div className="mt-2 text-sm text-gray-500">
          Try searching for terms like "install", "pricing", or "security"
        </div>
      )}
    </motion.div>
  );
};

export default FAQSearch;