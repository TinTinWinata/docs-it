import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import Pricing from '@/components/sections/Pricing';
import PricingTable from '@/components/ui/PricingTable';
import EmailSignup from '@/components/ui/EmailSignup';
import CTAButton from '@/components/ui/CTAButton';

// Mock useInView hook
jest.mock('@/hooks/useInView', () => ({
  useInView: () => [jest.fn(), true],
}));

describe('Pricing Components', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('CTAButton Component', () => {
    it('renders button correctly', () => {
      render(<CTAButton>Click me</CTAButton>);

      expect(screen.getByRole('button', { name: 'Click me' })).toBeInTheDocument();
    });

    it('renders as link when href is provided', () => {
      render(<CTAButton href="/test">Click me</CTAButton>);

      const link = screen.getByRole('link', { name: 'Click me' });
      expect(link).toBeInTheDocument();
      expect(link).toHaveAttribute('href', '/test');
    });

    it('applies correct variant classes', () => {
      const { container } = render(<CTAButton variant="secondary">Secondary</CTAButton>);

      expect(container.firstChild).toHaveClass('bg-white');
      expect(container.firstChild).toHaveClass('text-blue-600');
      expect(container.firstChild).toHaveClass('border-2');
      expect(container.firstChild).toHaveClass('border-blue-600');
    });

    it('applies correct size classes', () => {
      const { container } = render(<CTAButton size="lg">Large</CTAButton>);

      expect(container.firstChild).toHaveClass('px-8');
      expect(container.firstChild).toHaveClass('py-4');
      expect(container.firstChild).toHaveClass('text-lg');
    });

    it('handles disabled state', () => {
      const onClick = jest.fn();
      render(<CTAButton disabled onClick={onClick}>Disabled</CTAButton>);

      const button = screen.getByRole('button', { name: 'Disabled' });
      expect(button).toBeDisabled();
      expect(button).toHaveClass('opacity-50');
      expect(button).toHaveClass('cursor-not-allowed');
    });

    it('calls onClick handler', () => {
      const onClick = jest.fn();
      render(<CTAButton onClick={onClick}>Click me</CTAButton>);

      fireEvent.click(screen.getByRole('button', { name: 'Click me' }));
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('has proper accessibility attributes', () => {
      render(<CTAButton ariaLabel="Custom label">Button</CTAButton>);

      expect(screen.getByRole('button')).toHaveAttribute('aria-label', 'Custom label');
    });
  });

  describe('PricingTable Component', () => {
    it('renders pricing plans correctly', () => {
      render(<PricingTable />);

      expect(screen.getByText('Free')).toBeInTheDocument();
      expect(screen.getByText('Pro')).toBeInTheDocument();
      expect(screen.getByText('$0')).toBeInTheDocument();
      expect(screen.getByText('$9')).toBeInTheDocument();
    });

    it('displays features for each plan', () => {
      render(<PricingTable />);

      expect(screen.getByText('3 document creations')).toBeInTheDocument();
      expect(screen.getByText('Unlimited document creation')).toBeInTheDocument();
      expect(screen.getByText('Basic PDF export')).toBeInTheDocument();
      expect(screen.getByText('Advanced export formats')).toBeInTheDocument();
    });

    it('shows "Most Popular" badge for Pro plan', () => {
      render(<PricingTable />);

      expect(screen.getByText('Most Popular')).toBeInTheDocument();
    });

    it('renders CTA buttons for each plan', () => {
      render(<PricingTable />);

      expect(screen.getByText('Get Started Free')).toBeInTheDocument();
      expect(screen.getByText('Start Free Trial')).toBeInTheDocument();
    });

    it('has proper responsive classes', () => {
      const { container } = render(<PricingTable />);

      expect(container.firstChild).toHaveClass('grid-cols-1');
      expect(container.firstChild).toHaveClass('md:grid-cols-2');
    });

    it('highlights Pro plan correctly', () => {
      const { container } = render(<PricingTable />);

      const proCard = container.querySelectorAll('.rounded-2xl')[1];
      expect(proCard).toHaveClass('bg-blue-50');
      expect(proCard).toHaveClass('border-2');
      expect(proCard).toHaveClass('border-blue-200');
    });
  });

  describe('EmailSignup Component', () => {
    it('renders signup form correctly', () => {
      render(<EmailSignup />);

      expect(screen.getByText('Get Early Access')).toBeInTheDocument();
      expect(screen.getByLabelText('Email Address')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Get Early Access' })).toBeInTheDocument();
    });

    it('validates email format', async () => {
      render(<EmailSignup />);

      const emailInput = screen.getByLabelText('Email Address');
      const submitButton = screen.getByRole('button', { name: 'Get Early Access' });

      // Enter invalid email
      fireEvent.change(emailInput, { target: { value: 'invalid-email' } });
      fireEvent.click(submitButton);

      expect(await screen.findByText('Please enter a valid email address')).toBeInTheDocument();
    });

    it('submits form with valid email', async () => {
      render(<EmailSignup />);

      const emailInput = screen.getByLabelText('Email Address');
      const submitButton = screen.getByRole('button', { name: 'Get Early Access' });

      // Enter valid email
      fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
      fireEvent.click(submitButton);

      // Should show loading state
      expect(screen.getByText('Signing up...')).toBeInTheDocument();
    });

    it('shows success message after submission', async () => {
      render(<EmailSignup />);

      const emailInput = screen.getByLabelText('Email Address');
      const submitButton = screen.getByRole('button', { name: 'Get Early Access' });

      // Submit valid email
      fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
      fireEvent.click(submitButton);

      // Wait for success state
      await waitFor(() => {
        expect(screen.getByText('Welcome aboard!')).toBeInTheDocument();
      });
    });

    it('resets form after success', async () => {
      render(<EmailSignup />);

      const emailInput = screen.getByLabelText('Email Address');
      const submitButton = screen.getByRole('button', { name: 'Get Early Access' });

      // Submit and wait for success
      fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText('Welcome aboard!')).toBeInTheDocument();
      });

      // Click to reset
      fireEvent.click(screen.getByText('Sign up another email'));

      expect(screen.getByLabelText('Email Address')).toHaveValue('');
      expect(screen.getByRole('button', { name: 'Get Early Access' })).toBeInTheDocument();
    });

    it('has proper privacy policy links', () => {
      render(<EmailSignup />);

      expect(screen.getByText('Privacy Policy')).toBeInTheDocument();
      expect(screen.getByText('Terms of Service')).toBeInTheDocument();
    });
  });

  describe('Pricing Section', () => {
    it('renders section with proper heading', () => {
      render(<Pricing />);

      expect(screen.getByText('Simple, Transparent Pricing')).toBeInTheDocument();
    });

    it('displays all subsections', () => {
      render(<Pricing />);

      expect(screen.getByText('Why docs-it is Better')).toBeInTheDocument();
      expect(screen.getByText('Professional Results, Fraction of the Cost')).toBeInTheDocument();
      expect(screen.getByText('Get Early Access')).toBeInTheDocument();
    });

    it('shows competitive comparison table', () => {
      render(<Pricing />);

      expect(screen.getByText('Feature')).toBeInTheDocument();
      expect(screen.getByText('docs-it')).toBeInTheDocument();
      expect(screen.getByText('Enterprise Solutions')).toBeInTheDocument();
    });

    it('displays value proposition', () => {
      render(<Pricing />);

      expect(screen.getByText('$9/month')).toBeInTheDocument();
      expect(screen.getByText('vs $20-50/month for competitors')).toBeInTheDocument();
    });

    it('shows trust indicators', () => {
      render(<Pricing />);

      expect(screen.getByText('No hidden fees')).toBeInTheDocument();
      expect(screen.getByText('Cancel anytime')).toBeInTheDocument();
      expect(screen.getByText('30-day money-back guarantee')).toBeInTheDocument();
    });

    it('has proper accessibility attributes', () => {
      render(<Pricing />);

      expect(screen.getByLabelText('pricing-heading')).toBeInTheDocument();
      expect(screen.getByRole('region')).toHaveAttribute('aria-labelledby', 'pricing-heading');
    });

    it('has proper responsive classes', () => {
      const { container } = render(<Pricing />);

      expect(container.firstChild).toHaveClass('py-16');
      expect(container.firstChild).toHaveClass('md:py-24');
    });
  });
});