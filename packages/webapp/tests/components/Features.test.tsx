/**
 * Features Component Tests
 * Comprehensive testing for features showcase section
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import Features from '../../src/components/sections/Features';
import { FeatureCard } from '../../src/components/ui/FeatureCard';

// Extend jest matchers
expect.extend(toHaveNoViolations);

// Mock framer-motion for testing
jest.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    section: ({ children, ...props }: any) => <section {...props}>{children}</section>,
    button: ({ children, ...props }: any) => <button {...props}>{children}</button>,
  },
  AnimatePresence: ({ children }: any) => children,
}));

// Mock useInView hook
jest.mock('../../src/hooks/useInView', () => ({
  useInView: () => [jest.fn(), true],
}));

// Mock performance utilities
jest.mock('../../src/utils/performance', () => ({
  PerformanceMetrics: {
    mark: jest.fn(),
  },
}));

describe('Features Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    test('renders features section with correct heading', () => {
      render(<Features />);

      expect(screen.getByRole('heading', { level: 2, name: /powerful features that save time/i })).toBeInTheDocument();
    });

    test('renders all 6 feature cards', () => {
      render(<Features />);

      const featureCards = screen.getAllByRole('button', { name: /feature:/i });
      expect(featureCards).toHaveLength(6);
    });

    test('renders feature titles correctly', () => {
      render(<Features />);

      expect(screen.getByText('Chrome Extension Recording')).toBeInTheDocument();
      expect(screen.getByText('Automatic Screenshot Capture')).toBeInTheDocument();
      expect(screen.getByText('Smart Document Generation')).toBeInTheDocument();
      expect(screen.getByText('Multiple Export Formats')).toBeInTheDocument();
      expect(screen.getByText('Freemium Model')).toBeInTheDocument();
      expect(screen.getByText('Professional Templates')).toBeInTheDocument();
    });

    test('renders CTA buttons', () => {
      render(<Features />);

      expect(screen.getByRole('button', { name: /start your free trial/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /watch demo/i })).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    test('has no accessibility violations', async () => {
      const { container } = render(<Features />);
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    test('has proper ARIA labels and roles', () => {
      render(<Features />);

      const section = screen.getByRole('region', { name: /features/i });
      expect(section).toHaveAttribute('aria-labelledby', 'features-heading');

      const featureCards = screen.getAllByRole('button', { name: /feature:/i });
      featureCards.forEach(card => {
        expect(card).toHaveAttribute('aria-expanded');
        expect(card).toHaveAttribute('tabIndex', '0');
      });
    });

    test('supports keyboard navigation', () => {
      render(<Features />);

      const firstFeatureCard = screen.getAllByRole('button', { name: /feature:/i })[0];

      // Focus and activate with Enter key
      firstFeatureCard.focus();
      fireEvent.keyDown(firstFeatureCard, { key: 'Enter' });

      expect(firstFeatureCard).toHaveAttribute('aria-expanded', 'true');
    });
  });

  describe('Responsive Design', () => {
    test('applies responsive grid classes', () => {
      render(<Features />);

      const grid = screen.getByRole('region', { name: /features/i })
        .querySelector('.grid.grid-cols-1.md\\:grid-cols-2.lg\\:grid-cols-3');

      expect(grid).toBeInTheDocument();
    });

    test('responsive text classes are applied', () => {
      render(<Features />);

      const heading = screen.getByRole('heading', { level: 2 });
      expect(heading).toHaveClass('text-h1');

      const description = screen.getByText(/everything you need to create professional documentation/i);
      expect(description).toHaveClass('text-body-large');
    });
  });

  describe('Performance', () => {
    test('marks performance metrics when viewed', () => {
      const { PerformanceMetrics } = require('../../src/utils/performance');

      render(<Features />);

      expect(PerformanceMetrics.mark).toHaveBeenCalledWith('features-section-viewed');
    });

    test('marks performance metrics on CTA click', () => {
      const { PerformanceMetrics } = require('../../src/utils/performance');

      render(<Features />);

      const ctaButton = screen.getByRole('button', { name: /start your free trial/i });
      fireEvent.click(ctaButton);

      expect(PerformanceMetrics.mark).toHaveBeenCalledWith('features-cta-clicked');
    });
  });
});

describe('FeatureCard Component', () => {
  const mockFeature = {
    title: 'Test Feature',
    description: 'Test feature description',
    benefits: ['Benefit 1', 'Benefit 2', 'Benefit 3'],
    icon: <div data-testid="test-icon">Icon</div>,
    detailedDescription: 'Detailed description of the feature',
    metrics: {
      label: 'Test Metric',
      value: '100%',
      improvement: '50%'
    }
  };

  describe('Rendering', () => {
    test('renders feature card with all content', () => {
      render(<FeatureCard {...mockFeature} />);

      expect(screen.getByText('Test Feature')).toBeInTheDocument();
      expect(screen.getByText('Test feature description')).toBeInTheDocument();
      expect(screen.getByText('Benefit 1')).toBeInTheDocument();
      expect(screen.getByTestId('test-icon')).toBeInTheDocument();
    });

    test('renders metrics when provided', () => {
      render(<FeatureCard {...mockFeature} />);

      expect(screen.getByText('100%')).toBeInTheDocument();
      expect(screen.getByText('Test Metric')).toBeInTheDocument();
      expect(screen.getByText('50% improvement')).toBeInTheDocument();
    });

    test('renders without metrics when not provided', () => {
      const featureWithoutMetrics = { ...mockFeature };
      delete featureWithoutMetrics.metrics;

      render(<FeatureCard {...featureWithoutMetrics} />);

      expect(screen.getByText('Test Feature')).toBeInTheDocument();
      expect(screen.queryByText('100%')).not.toBeInTheDocument();
    });
  });

  describe('Interactions', () => {
    test('expands card on click', async () => {
      render(<FeatureCard {...mockFeature} />);

      const card = screen.getByRole('button', { name: /feature: test feature/i });

      expect(card).toHaveAttribute('aria-expanded', 'false');

      fireEvent.click(card);

      await waitFor(() => {
        expect(card).toHaveAttribute('aria-expanded', 'true');
        expect(screen.getByText('Detailed description of the feature')).toBeInTheDocument();
      });
    });

    test('calls onLearnMore when Learn More button is clicked', () => {
      const mockOnLearnMore = jest.fn();

      render(<FeatureCard {...mockFeature} onLearnMore={mockOnLearnMore} />);

      const learnMoreButton = screen.getByRole('button', { name: /view details/i });
      fireEvent.click(learnMoreButton);

      expect(mockOnLearnMore).toHaveBeenCalledTimes(1);
    });

    test('supports keyboard interaction', () => {
      render(<FeatureCard {...mockFeature} />);

      const card = screen.getByRole('button', { name: /feature: test feature/i });

      // Test Enter key
      fireEvent.keyDown(card, { key: 'Enter' });
      expect(card).toHaveAttribute('aria-expanded', 'true');

      // Test Space key
      fireEvent.keyDown(card, { key: ' ' });
      expect(card).toHaveAttribute('aria-expanded', 'false');
    });
  });

  describe('Accessibility', () => {
    test('has no accessibility violations', async () => {
      const { container } = render(<FeatureCard {...mockFeature} />);
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    test('has proper ARIA attributes', () => {
      render(<FeatureCard {...mockFeature} />);

      const card = screen.getByRole('button', { name: /feature: test feature/i });
      expect(card).toHaveAttribute('aria-expanded');
      expect(card).toHaveAttribute('tabIndex', '0');
    });

    test('has proper button labels', () => {
      render(<FeatureCard {...mockFeature} />);

      expect(screen.getByRole('button', { name: /feature: test feature/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /learn more about test feature/i })).toBeInTheDocument();
    });
  });
});