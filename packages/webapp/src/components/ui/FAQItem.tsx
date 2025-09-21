import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { faqItemVariants, faqContentVariants, chevronVariants } from '../../animations/faq';
import { FAQItem as FAQItemType } from '../../data/faq';
import { useInView } from '../../hooks/useInView';

interface FAQItemProps {
  item: FAQItemType;
  index: number;
  isOpen?: boolean;
  onToggle?: () => void;
  className?: string;
  highlight?: boolean;
}

const FAQItemComponent: React.FC<FAQItemProps> = ({
  item,
  index,
  isOpen = false,
  onToggle,
  className = '',
  highlight = false,
}) => {
  const [internalIsOpen, setInternalIsOpen] = useState(isOpen);
  const [ref, isInView] = useInView({ threshold: 0.1 });

  const isControlled = isOpen !== undefined;
  const currentlyOpen = isControlled ? isOpen : internalIsOpen;

  const handleToggle = () => {
    if (isControlled) {
      onToggle?.();
    } else {
      setInternalIsOpen(!internalIsOpen);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleToggle();
    }
  };

  return (
    <motion.div
      ref={ref}
      custom={index}
      variants={faqItemVariants}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      className={`bg-white rounded-lg border border-gray-200 overflow-hidden transition-all duration-300 ${
        highlight ? 'ring-2 ring-yellow-400' : ''
      } ${className}`}
    >
      {/* Question Button */}
      <button
        onClick={handleToggle}
        onKeyDown={handleKeyDown}
        className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-inset"
        aria-expanded={currentlyOpen}
        aria-controls={`faq-answer-${item.id}`}
      >
        <span className="text-lg font-semibold text-gray-900 pr-4">
          {item.question}
        </span>
        <motion.div
          variants={chevronVariants}
          animate={currentlyOpen ? "open" : "closed"}
          className="flex-shrink-0 ml-4"
        >
          <svg
            className="w-5 h-5 text-gray-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </motion.div>
      </button>

      {/* Answer Content */}
      <AnimatePresence>
        {currentlyOpen && (
          <motion.div
            id={`faq-answer-${item.id}`}
            variants={faqContentVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="px-6 pb-4"
          >
            <div className="prose prose-sm max-w-none text-gray-700">
              <p className="text-base leading-relaxed">
                {item.answer}
              </p>
            </div>

            {/* Category Badge */}
            <div className="mt-4 flex items-center">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                {item.category.split('-').map(word =>
                  word.charAt(0).toUpperCase() + word.slice(1)
                ).join(' ')}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default FAQItemComponent;