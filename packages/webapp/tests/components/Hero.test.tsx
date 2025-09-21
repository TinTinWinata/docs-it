import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Hero from '../../src/components/sections/Hero';

// Mock performance APIs
Object.defineProperty(window, 'performance', {
  value: {
    now: jest.fn(() => Date.now()),
    mark: jest.fn(),
    measure: jest.fn(),
    getEntriesByName: jest.fn(() => []),
  },
});

// Mock matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Mock scrollIntoView
Element.prototype.scrollIntoView = jest.fn();

describe('Hero Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders hero section with main content', () => {
    render(<Hero />);

    // Check for main headline
    expect(screen.getByText(/Transform Your/)).toBeInTheDocument();
    expect(screen.getByText('Documentation')).toBeInTheDocument();
    expect(screen.getByText('Workflow')).toBeInTheDocument();

    // Check for sub-headline
    expect(screen.getByText(/Capture, organize, and share professional documentation/)).toBeInTheDocument();

    // Check for trust indicators
    expect(screen.getByText('10,000+ users')).toBeInTheDocument();
    expect(screen.getByText('4.9/5 rating')).toBeInTheDocument();
    expect(screen.getByText('No credit card required')).toBeInTheDocument();
  });

  it('renders CTA buttons with correct labels', () => {
    render(<Hero />);

    const startTrialButton = screen.getByRole('button', { name: /start your free trial/i });
    const watchDemoButton = screen.getByRole('button', { name: /watch product demonstration/i });

    expect(startTrialButton).toBeInTheDocument();
    expect(watchDemoButton).toBeInTheDocument();
    expect(startTrialButton).toHaveTextContent('Start Free Trial');
    expect(watchDemoButton).toHaveTextContent('Watch Demo');
  });

  it('renders product mockup with dashboard content', () => {
    render(<Hero />);

    // Check for browser window frame
    expect(screen.getByText('docs-it.com/dashboard')).toBeInTheDocument();
    expect(screen.getByText('Recent Documents')).toBeInTheDocument();

    // Check for statistics
    expect(screen.getByText('247')).toBeInTheDocument();
    expect(screen.getByText('89')).toBeInTheDocument();
    expect(screen.getByText('156')).toBeInTheDocument();
    expect(screen.getByText('Screenshots')).toBeInTheDocument();
    expect(screen.getByText('Documents')).toBeInTheDocument();
    expect(screen.getByText('Exports')).toBeInTheDocument();
  });

  it('renders scroll indicator', () => {
    render(<Hero />);

    const scrollIndicator = screen.getByText('Scroll to explore');
    expect(scrollIndicator).toBeInTheDocument();
  });

  it('handles CTA button clicks', () => {
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
    render(<Hero />);

    const startTrialButton = screen.getByRole('button', { name: /start your free trial/i });
    const watchDemoButton = screen.getByRole('button', { name: /watch product demonstration/i });

    fireEvent.click(startTrialButton);
    expect(consoleSpy).toHaveBeenCalledWith('Get Started clicked');

    fireEvent.click(watchDemoButton);
    expect(consoleSpy).toHaveBeenCalledWith('Watch Demo clicked');

    consoleSpy.mockRestore();
  });

  it('handles scroll indicator click', () => {
    // Mock getElementById
    const mockElement = {
      scrollIntoView: jest.fn(),
    };
    const getElementByIdSpy = jest.spyOn(document, 'getElementById').mockReturnValue(mockElement as any);

    render(<Hero />);

    const scrollIndicator = screen.getByText('Scroll to explore');
    fireEvent.click(scrollIndicator);

    expect(getElementByIdSpy).toHaveBeenCalledWith('features');
    expect(mockElement.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth' });

    getElementByIdSpy.mockRestore();
  });

  it('applies correct accessibility attributes', () => {
    render(<Hero />);

    const startTrialButton = screen.getByRole('button', { name: /start your free trial/i });
    const watchDemoButton = screen.getByRole('button', { name: /watch product demonstration/i });

    expect(startTrialButton).toHaveAttribute('aria-label', 'Start your free trial of docs-it');
    expect(watchDemoButton).toHaveAttribute('aria-label', 'Watch product demonstration video');
  });

  it('renders animated background elements', () => {
    render(<Hero />);

    // Check that the component renders without crashing
    // (Framer Motion animations are mocked, so we mainly test structure)
    const heroSection = screen.getByRole('main').previousElementSibling;
    expect(heroSection).toBeInTheDocument();
  });

  it('applies custom className when provided', () => {
    const customClass = 'custom-hero-class';
    render(<Hero className={customClass} />);

    // Find the hero section by looking for the headline
    const heroElement = screen.getByText(/Transform Your/).closest('section');
    expect(heroElement).toHaveClass(customClass);
  });

  it('has proper semantic structure', () => {
    render(<Hero />);

    // Check for semantic HTML structure
    const heroSection = screen.getByRole('main').previousElementSibling;
    expect(heroSection?.tagName.toLowerCase()).toBe('section');

    // Check for proper heading hierarchy
    const h1 = screen.getByRole('heading', { level: 1 });
    expect(h1).toBeInTheDocument();
    expect(h1).toHaveTextContent(/Transform Your.*Documentation.*Workflow/);
  });

  it('renders trust indicators with proper styling', () => {
    render(<Hero />);

    // Check for user avatars (numbered circles)
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();

    // Check for star rating
    const starRating = screen.getByText('⭐⭐⭐⭐⭐');
    expect(starRating).toBeInTheDocument();

    // Check for checkmark
    const checkmark = screen.getByText('✅');
    expect(checkmark).toBeInTheDocument();
  });

  it('handles missing features element gracefully', () => {
    const getElementByIdSpy = jest.spyOn(document, 'getElementById').mockReturnValue(null);

    render(<Hero />);

    const scrollIndicator = screen.getByText('Scroll to explore');

    // Should not throw error when features element doesn't exist
    expect(() => {
      fireEvent.click(scrollIndicator);
    }).not.toThrow();

    getElementByIdSpy.mockRestore();
  });

  it('renders floating animation elements', () => {
    render(<Hero />);

    // Check that floating screenshot elements are present (emojis in this case)
    const screenshots = screen.getAllByText('📸');
    const checkmarks = screen.getAllByText('✅');

    expect(screenshots.length).toBeGreaterThan(0);
    expect(checkmarks.length).toBeGreaterThan(0);
  });
});