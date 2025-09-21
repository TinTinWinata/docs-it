import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ProductDemo from '../../src/components/sections/ProductDemo';

// Mock requestAnimationFrame for animations
global.requestAnimationFrame = jest.fn((cb) => setTimeout(cb, 16));
global.cancelAnimationFrame = jest.fn();

describe('ProductDemo Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('renders product demo section with title and description', () => {
    render(<ProductDemo />);

    expect(screen.getByText('See docs-it in Action')).toBeInTheDocument();
    expect(screen.getByText(/Watch how docs-it transforms your workflow/)).toBeInTheDocument();
  });

  it('renders demo controls with play button', () => {
    render(<ProductDemo />);

    const startDemoButton = screen.getByRole('button', { name: /start demo/i });
    const playButton = screen.getByRole('button', { name: /play demo/i });

    expect(startDemoButton).toBeInTheDocument();
    expect(playButton).toBeInTheDocument();
  });

  it('renders before/after comparison when toggled', () => {
    render(<ProductDemo />);

    const beforeAfterButton = screen.getByRole('button', { name: /before\/after/i });
    fireEvent.click(beforeAfterButton);

    expect(screen.getByText('Manual Documentation')).toBeInTheDocument();
    expect(screen.getByText('With docs-it')).toBeInTheDocument();
    expect(screen.getByText('94% Time Savings!')).toBeInTheDocument();
  });

  it('shows demo steps with correct information', () => {
    render(<ProductDemo />);

    // Should show first step initially
    expect(screen.getByText('Start Recording')).toBeInTheDocument();
    expect(screen.getByText('Click the extension button to begin capturing your workflow')).toBeInTheDocument();
  });

  it('handles play and pause functionality', async () => {
    render(<ProductDemo autoplay={false} />);

    const playButton = screen.getByRole('button', { name: /play demo/i });

    // Start playing
    fireEvent.click(playButton);

    // Should show pause button when playing
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /pause demo/i })).toBeInTheDocument();
    });
  });

  it('handles step navigation with next/previous buttons', () => {
    render(<ProductDemo />);

    const nextButton = screen.getByRole('button', { name: /next step/i });
    const previousButton = screen.getByRole('button', { name: /previous step/i });

    // Previous should be disabled on first step
    expect(previousButton).toBeDisabled();

    // Click next
    fireEvent.click(nextButton);

    // Should advance to step 2
    expect(screen.getByText('Step 2 of 6')).toBeInTheDocument();
  });

  it('handles speed control changes', () => {
    render(<ProductDemo />);

    const speedButtons = screen.getAllByText(/[0-9.]+x/);
    expect(speedButtons).toHaveLength(4); // 0.5x, 1x, 1.5x, 2x

    // Click 2x speed
    const twoXButton = screen.getByRole('button', { name: /set speed to 2x/i });
    fireEvent.click(twoXButton);

    // Button should be selected
    expect(twoXButton).toHaveClass('bg-primary-500');
  });

  it('handles keyboard shortcuts', () => {
    render(<ProductDemo />);

    const demoControls = screen.getByRole('group', { name: /demo playback controls/i });

    // Space key should play/pause
    fireEvent.keyDown(demoControls, { key: ' ' });

    // Arrow keys should navigate
    fireEvent.keyDown(demoControls, { key: 'ArrowRight' });
    fireEvent.keyDown(demoControls, { key: 'ArrowLeft' });

    // Number keys should change speed
    fireEvent.keyDown(demoControls, { key: '2' });
  });

  it('shows keyboard shortcuts hint', () => {
    render(<ProductDemo />);

    const shortcutsButton = screen.getByText('Keyboard shortcuts');
    fireEvent.click(shortcutsButton);

    expect(screen.getByText('Play/Pause')).toBeInTheDocument();
    expect(screen.getByText('Previous step')).toBeInTheDocument();
    expect(screen.getByText('Next step')).toBeInTheDocument();
  });

  it('renders step indicators and progress bar', () => {
    render(<ProductDemo />);

    // Check for progress bar
    const progressBar = screen.getByRole('progressbar');
    expect(progressBar).toBeInTheDocument();

    // Check for step indicators (6 steps)
    const stepIndicators = screen.getAllByRole('button', { name: /go to step [1-6]/i });
    expect(stepIndicators).toHaveLength(6);
  });

  it('handles step seeking via step indicators', () => {
    render(<ProductDemo />);

    const step3Button = screen.getByRole('button', { name: /go to step 3/i });
    fireEvent.click(step3Button);

    expect(screen.getByText('Step 3 of 6')).toBeInTheDocument();
  });

  it('handles progress bar clicking for seeking', () => {
    render(<ProductDemo />);

    const progressBar = screen.getByRole('progressbar').parentElement;

    // Mock getBoundingClientRect
    const mockGetBoundingClientRect = jest.fn(() => ({
      left: 0,
      width: 300,
      top: 0,
      right: 300,
      bottom: 20,
      height: 20,
    }));
    progressBar!.getBoundingClientRect = mockGetBoundingClientRect;

    // Click at 50% of progress bar (should go to step 3)
    fireEvent.click(progressBar!, { clientX: 150 });

    expect(screen.getByText('Step 3 of 6')).toBeInTheDocument();
  });

  it('shows interactive tooltips on hover', async () => {
    render(<ProductDemo />);

    // Find an interactive element (the extension button in step 1)
    const extensionButton = screen.getByText('docs-it');

    fireEvent.mouseEnter(extensionButton);

    await waitFor(() => {
      expect(screen.getByText('Click to start recording')).toBeInTheDocument();
    });

    fireEvent.mouseLeave(extensionButton);

    await waitFor(() => {
      expect(screen.queryByText('Click to start recording')).not.toBeInTheDocument();
    });
  });

  it('applies correct accessibility attributes', () => {
    render(<ProductDemo />);

    // Check ARIA labels
    const progressBar = screen.getByRole('progressbar');
    expect(progressBar).toHaveAttribute('aria-valuenow');
    expect(progressBar).toHaveAttribute('aria-valuemin', '0');
    expect(progressBar).toHaveAttribute('aria-valuemax', '100');

    // Check button labels
    const playButton = screen.getByRole('button', { name: /play demo/i });
    expect(playButton).toHaveAttribute('aria-label');
  });

  it('handles autoplay prop correctly', () => {
    render(<ProductDemo autoplay={true} />);

    // Should start playing automatically
    expect(screen.getByRole('button', { name: /pause demo/i })).toBeInTheDocument();
  });

  it('applies custom className when provided', () => {
    const customClass = 'custom-demo-class';
    const { container } = render(<ProductDemo className={customClass} />);

    const sectionElement = container.querySelector('section');
    expect(sectionElement).toHaveClass(customClass);
  });

  it('advances steps automatically when playing', async () => {
    render(<ProductDemo autoplay={true} />);

    // Fast forward through step duration
    jest.advanceTimersByTime(2000); // First step duration

    await waitFor(() => {
      expect(screen.getByText('Step 2 of 6')).toBeInTheDocument();
    });
  });

  it('stops at the last step', async () => {
    render(<ProductDemo autoplay={true} />);

    // Fast forward through all steps
    jest.advanceTimersByTime(15000); // Total duration of all steps

    await waitFor(() => {
      expect(screen.getByText('Step 6 of 6')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /play demo/i })).toBeInTheDocument(); // Should pause at end
    });
  });
});