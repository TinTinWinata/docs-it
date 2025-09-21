import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import FAQ from '@/components/sections/FAQ';
import FAQSearch from '@/components/ui/FAQSearch';
import FAQItem from '@/components/ui/FAQItem';
import { faqData, searchFAQ } from '@/data/faq';

// Mock useInView hook
jest.mock('@/hooks/useInView', () => ({
  useInView: () => [jest.fn(), true],
}));

describe('FAQ Components', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('FAQSearch Component', () => {
    it('renders search input correctly', () => {
      const onSearch = jest.fn();
      render(<FAQSearch onSearch={onSearch} />);

      expect(screen.getByLabelText('Search frequently asked questions')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Search FAQs...')).toBeInTheDocument();
    });

    it('calls onSearch when typing', async () => {
      const onSearch = jest.fn();
      render(<FAQSearch onSearch={onSearch} />);

      const input = screen.getByLabelText('Search frequently asked questions');
      fireEvent.change(input, { target: { value: 'pricing' } });

      // Wait for debounce
      await waitFor(() => {
        expect(onSearch).toHaveBeenCalled();
      });
    });

    it('shows clear button when text is entered', () => {
      const onSearch = jest.fn();
      render(<FAQSearch onSearch={onSearch} />);

      const input = screen.getByLabelText('Search frequently asked questions');
      fireEvent.change(input, { target: { value: 'test' } });

      expect(screen.getByLabelText('Clear search')).toBeInTheDocument();
    });

    it('clears search when clear button is clicked', () => {
      const onSearch = jest.fn();
      const onSearchChange = jest.fn();
      render(<FAQSearch onSearch={onSearch} onSearchChange={onSearchChange} />);

      const input = screen.getByLabelText('Search frequently asked questions');
      fireEvent.change(input, { target: { value: 'test' } });

      const clearButton = screen.getByLabelText('Clear search');
      fireEvent.click(clearButton);

      expect(input).toHaveValue('');
      expect(onSearchChange).toHaveBeenCalledWith('');
      expect(onSearch).toHaveBeenCalledWith([]);
    });

    it('displays search help text initially', () => {
      const onSearch = jest.fn();
      render(<FAQSearch onSearch={onSearch} />);

      expect(screen.getByText('Try searching for terms like "install", "pricing", or "security"')).toBeInTheDocument();
    });
  });

  describe('FAQItem Component', () => {
    const mockItem = {
      id: 'test-1',
      category: 'getting-started',
      question: 'Test Question?',
      answer: 'Test Answer',
      keywords: ['test', 'question'],
    };

    it('renders FAQ item correctly', () => {
      render(<FAQItem item={mockItem} index={0} />);

      expect(screen.getByText('Test Question?')).toBeInTheDocument();
      expect(screen.getByLabelText('faq-answer-test-1')).toBeInTheDocument();
    });

    it('expands when clicked', () => {
      render(<FAQItem item={mockItem} index={0} />);

      const button = screen.getByRole('button', { name: 'Test Question?' });
      fireEvent.click(button);

      expect(screen.getByText('Test Answer')).toBeInTheDocument();
      expect(button).toHaveAttribute('aria-expanded', 'true');
    });

    it('collapses when clicked again', () => {
      render(<FAQItem item={mockItem} index={0} />);

      const button = screen.getByRole('button', { name: 'Test Question?' });

      // Click to expand
      fireEvent.click(button);
      expect(screen.getByText('Test Answer')).toBeInTheDocument();

      // Click to collapse
      fireEvent.click(button);
      expect(screen.queryByText('Test Answer')).not.toBeInTheDocument();
      expect(button).toHaveAttribute('aria-expanded', 'false');
    });

    it('shows category badge when expanded', () => {
      render(<FAQItem item={mockItem} index={0} />);

      const button = screen.getByRole('button', { name: 'Test Question?' });
      fireEvent.click(button);

      expect(screen.getByText('Getting Started')).toBeInTheDocument();
    });

    it('can be controlled by props', () => {
      const onToggle = jest.fn();
      const { rerender } = render(
        <FAQItem item={mockItem} index={0} isOpen={true} onToggle={onToggle} />
      );

      expect(screen.getByText('Test Answer')).toBeInTheDocument();

      rerender(
        <FAQItem item={mockItem} index={0} isOpen={false} onToggle={onToggle} />
      );

      expect(screen.queryByText('Test Answer')).not.toBeInTheDocument();
    });

    it('calls onToggle when clicked', () => {
      const onToggle = jest.fn();
      render(<FAQItem item={mockItem} index={0} onToggle={onToggle} />);

      const button = screen.getByRole('button', { name: 'Test Question?' });
      fireEvent.click(button);

      expect(onToggle).toHaveBeenCalledTimes(1);
    });

    it('supports keyboard navigation', () => {
      const onToggle = jest.fn();
      render(<FAQItem item={mockItem} index={0} onToggle={onToggle} />);

      const button = screen.getByRole('button', { name: 'Test Question?' });

      // Test Enter key
      fireEvent.keyDown(button, { key: 'Enter' });
      expect(onToggle).toHaveBeenCalledTimes(1);

      // Test Space key
      fireEvent.keyDown(button, { key: ' ' });
      expect(onToggle).toHaveBeenCalledTimes(2);
    });
  });

  describe('FAQ Section', () => {
    it('renders FAQ section with proper heading', () => {
      render(<FAQ />);

      expect(screen.getByText('Frequently Asked Questions')).toBeInTheDocument();
      expect(screen.getByLabelText('faq-heading')).toBeInTheDocument();
    });

    it('displays search functionality', () => {
      render(<FAQ />);

      expect(screen.getByPlaceholderText('Search FAQs...')).toBeInTheDocument();
    });

    it('shows category tabs', () => {
      render(<FAQ />);

      expect(screen.getByText('All Categories')).toBeInTheDocument();
      expect(screen.getByText('Getting Started')).toBeInTheDocument();
      expect(screen.getByText('Features & Functionality')).toBeInTheDocument();
    });

    it('displays FAQ items by default', () => {
      render(<FAQ />);

      expect(screen.getByText('How do I install the Chrome extension?')).toBeInTheDocument();
      expect(screen.getByText('How do I create my first document?')).toBeInTheDocument();
    });

    it('filters by category when category is selected', () => {
      render(<FAQ />);

      // Click on Getting Started category
      const categoryButton = screen.getByText('Getting Started');
      fireEvent.click(categoryButton);

      // Should show getting-started questions
      expect(screen.getByText('How do I install the Chrome extension?')).toBeInTheDocument();
      expect(screen.getByText('How do I create my first document?')).toBeInTheDocument();

      // Should not show pricing questions
      expect(screen.queryByText('How does the 3 free uses limit work?')).not.toBeInTheDocument();
    });

    it('shows contact information', () => {
      render(<FAQ />);

      expect(screen.getByText('Still Have Questions?')).toBeInTheDocument();
      expect(screen.getByText('Email Support')).toBeInTheDocument();
      expect(screen.getByText('Support Hours')).toBeInTheDocument();
      expect(screen.getByText('Documentation')).toBeInTheDocument();
    });

    it('has proper legal links', () => {
      render(<FAQ />);

      expect(screen.getByText('Privacy Policy')).toBeInTheDocument();
      expect(screen.getByText('Terms of Service')).toBeInTheDocument();
      expect(screen.getByText('GDPR Compliance')).toBeInTheDocument();
      expect(screen.getByText('Cookie Policy')).toBeInTheDocument();
    });

    it('has responsive design classes', () => {
      const { container } = render(<FAQ />);

      expect(container.firstChild).toHaveClass('py-16');
      expect(container.firstChild).toHaveClass('md:py-24');
    });

    it('shows no results message when search yields no results', () => {
      render(<FAQ />);

      const searchInput = screen.getByPlaceholderText('Search FAQs...');
      fireEvent.change(searchInput, { target: { value: 'nonexistent term' } });

      // Wait for search to complete
      waitFor(() => {
        expect(screen.getByText('No results found')).toBeInTheDocument();
      });
    });
  });

  describe('searchFAQ Function', () => {
    it('returns empty array for empty query', () => {
      const results = searchFAQ('');
      expect(results).toEqual([]);
    });

    it('searches by question text', () => {
      const results = searchFAQ('install');
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].question.toLowerCase()).toContain('install');
    });

    it('searches by answer text', () => {
      const results = searchFAQ('chrome');
      expect(results.length).toBeGreaterThan(0);
      expect(results.some(r => r.answer.toLowerCase().includes('chrome'))).toBe(true);
    });

    it('searches by keywords', () => {
      const results = searchFAQ('extension');
      expect(results.length).toBeGreaterThan(0);
      expect(results.some(r => r.keywords.includes('extension'))).toBe(true);
    });

    it('is case insensitive', () => {
      const results1 = searchFAQ('PRICING');
      const results2 = searchFAQ('pricing');
      expect(results1.length).toBe(results2.length);
    });
  });
});