import React, { useState, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { faqVariants, containerVariants, categoryTabVariants, contactInfoVariants } from '../../animations/faq';
import { useInView } from '../../hooks/useInView';
import FAQSearch from '../ui/FAQSearch';
import FAQItem from '../ui/FAQItem';
import CTAButton from '../ui/CTAButton';
import { faqData, faqCategories, FAQItem as FAQItemType } from '../../data/faq';

const FAQ: React.FC = () => {
  const [sectionRef, isSectionInView] = useInView({ threshold: 0.1 });
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<FAQItemType[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [openItems, setOpenItems] = useState<Set<string>>(new Set());

  // Filter FAQ items based on search and category
  const filteredFAQs = useMemo(() => {
    if (searchQuery.trim() !== '') {
      return searchResults;
    }

    if (selectedCategory === 'all') {
      return faqData;
    }

    return faqData.filter(item => item.category === selectedCategory);
  }, [searchQuery, selectedCategory]);

  const handleSearch = useCallback((results: FAQItemType[]) => {
    setSearchResults(results);
    if (results.length > 0) {
      // Auto-open first search result
      setOpenItems(new Set([results[0].id]));
    }
  }, []);

  const handleCategoryChange = useCallback((categoryId: string) => {
    setSelectedCategory(categoryId);
    setOpenItems(new Set()); // Close all items when changing category
  }, []);

  const toggleItem = useCallback((itemId: string) => {
    setOpenItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(itemId)) {
        newSet.delete(itemId);
      } else {
        newSet.add(itemId);
      }
      return newSet;
    });
  }, []);

  const contactInfo = [
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
      title: 'Email Support',
      description: 'Get help via email',
      value: 'support@docs-it.com',
    },
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      title: 'Support Hours',
      description: 'When we\'re available',
      value: 'Mon-Fri, 9 AM - 6 PM EST',
    },
    {
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
        </svg>
      ),
      title: 'Documentation',
      description: 'Detailed guides and API docs',
      value: 'docs.docs-it.com',
    },
  ];

  return (
    <section
      ref={sectionRef}
      className="py-16 md:py-24 bg-gray-50"
      aria-labelledby="faq-heading"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          variants={faqVariants}
          initial="hidden"
          animate={isSectionInView ? "visible" : "hidden"}
          className="text-center mb-12"
        >
          <h2
            id="faq-heading"
            className="text-3xl md:text-4xl font-bold text-gray-900 mb-4"
          >
            Frequently Asked Questions
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Everything you need to know about docs-it. Can't find what you're looking for?
          </p>
        </motion.div>

        {/* Search Section */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={isSectionInView ? "visible" : "hidden"}
          className="mb-8"
        >
          <div className="max-w-2xl mx-auto">
            <FAQSearch
              onSearch={handleSearch}
              onSearchChange={setSearchQuery}
            />
          </div>
        </motion.div>

        {/* Category Tabs */}
        {!searchQuery && (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate={isSectionInView ? "visible" : "hidden"}
            className="mb-8"
          >
            <div className="flex flex-wrap justify-center gap-2">
              <motion.button
                key="all"
                variants={categoryTabVariants}
                initial="hidden"
                animate="visible"
                custom={0}
                whileHover="hover"
                onClick={() => handleCategoryChange('all')}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedCategory === 'all'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                All Categories
              </motion.button>
              {faqCategories.map((category, index) => (
                <motion.button
                  key={category.id}
                  variants={categoryTabVariants}
                  initial="hidden"
                  animate="visible"
                  custom={index + 1}
                  whileHover="hover"
                  onClick={() => handleCategoryChange(category.id)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    selectedCategory === category.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                  }`}
                >
                  {category.name}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        {/* FAQ Items */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={isSectionInView ? "visible" : "hidden"}
          className="max-w-4xl mx-auto mb-16"
        >
          {filteredFAQs.length > 0 ? (
            <div className="space-y-4">
              {filteredFAQs.map((item, index) => (
                <FAQItem
                  key={item.id}
                  item={item}
                  index={index}
                  isOpen={openItems.has(item.id)}
                  onToggle={() => toggleItem(item.id)}
                  highlight={searchQuery && searchResults.some(r => r.id === item.id)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <svg
                className="w-16 h-16 mx-auto text-gray-400 mb-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                No results found
              </h3>
              <p className="text-gray-600">
                Try searching with different keywords or browse our categories.
              </p>
            </div>
          )}
        </motion.div>

        {/* Contact Information */}
        <motion.div
          variants={faqVariants}
          initial="hidden"
          animate={isSectionInView ? "visible" : "hidden"}
        >
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <h3 className="text-2xl font-bold text-center text-gray-900 mb-8">
              Still Have Questions?
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {contactInfo.map((info, index) => (
                <motion.div
                  key={info.title}
                  variants={contactInfoVariants}
                  custom={index}
                  className="text-center"
                >
                  <div className="flex justify-center mb-3 text-blue-600">
                    {info.icon}
                  </div>
                  <h4 className="font-semibold text-gray-900 mb-1">
                    {info.title}
                  </h4>
                  <p className="text-sm text-gray-600 mb-2">
                    {info.description}
                  </p>
                  <p className="text-sm font-medium text-gray-900">
                    {info.value}
                  </p>
                </motion.div>
              ))}
            </div>

            {/* CTA Button */}
            <div className="text-center">
              <CTAButton
                variant="primary"
                size="lg"
                href="/contact"
              >
                Contact Support
              </CTAButton>
            </div>

            {/* Legal Links */}
            <div className="mt-8 pt-8 border-t border-gray-200">
              <div className="flex flex-wrap justify-center gap-4 text-sm text-gray-600">
                <a
                  href="/privacy"
                  className="hover:text-blue-600 transition-colors"
                  aria-label="Read our Privacy Policy"
                >
                  Privacy Policy
                </a>
                <span aria-hidden="true">•</span>
                <a
                  href="/terms"
                  className="hover:text-blue-600 transition-colors"
                  aria-label="Read our Terms of Service"
                >
                  Terms of Service
                </a>
                <span aria-hidden="true">•</span>
                <a
                  href="/gdpr"
                  className="hover:text-blue-600 transition-colors"
                  aria-label="Read our GDPR Compliance information"
                >
                  GDPR Compliance
                </a>
                <span aria-hidden="true">•</span>
                <a
                  href="/cookies"
                  className="hover:text-blue-600 transition-colors"
                  aria-label="Read our Cookie Policy"
                >
                  Cookie Policy
                </a>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default FAQ;