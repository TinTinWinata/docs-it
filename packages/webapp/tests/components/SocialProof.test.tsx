import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import SocialProof from '@/components/sections/SocialProof';
import Statistics from '@/components/ui/Statistics';
import Testimonial from '@/components/ui/Testimonial';
import TrustBadges from '@/components/ui/TrustBadges';

// Mock useInView hook
jest.mock('@/hooks/useInView', () => ({
  useInView: () => [jest.fn(), true],
}));

describe('SocialProof Components', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Statistics Component', () => {
    it('renders statistics correctly', () => {
      render(<Statistics />);

      expect(screen.getByText('Documents Created')).toBeInTheDocument();
      expect(screen.getByText('Time Savings')).toBeInTheDocument();
      expect(screen.getByText('Happy Users')).toBeInTheDocument();
      expect(screen.getByText('Uptime')).toBeInTheDocument();
    });

    it('displays formatted numbers with suffixes', () => {
      render(<Statistics />);

      expect(screen.getByText('%')).toBeInTheDocument();
      expect(screen.getByText('+')).toBeInTheDocument();
    });

    it('renders proper grid layout', () => {
      const { container } = render(<Statistics />);

      expect(container.firstChild).toHaveClass('grid');
      expect(container.firstChild).toHaveClass('grid-cols-2');
    });
  });

  describe('Testimonial Component', () => {
    const testimonialProps = {
      quote: 'Great product!',
      author: 'John Doe',
      role: 'Manager',
      company: 'Test Corp',
      rating: 5,
      index: 0,
      isInView: true,
    };

    it('renders testimonial content correctly', () => {
      render(<Testimonial {...testimonialProps} />);

      expect(screen.getByText('Great product!')).toBeInTheDocument();
      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.getByText('Manager at Test Corp')).toBeInTheDocument();
    });

    it('displays star ratings correctly', () => {
      render(<Testimonial {...testimonialProps} />);

      expect(screen.getByText('(5/5)')).toBeInTheDocument();
    });

    it('renders author avatar with initials', () => {
      render(<Testimonial {...testimonialProps} />);

      expect(screen.getByText('JD')).toBeInTheDocument();
    });

    it('has proper hover effects classes', () => {
      const { container } = render(<Testimonial {...testimonialProps} />);

      expect(container.firstChild).toHaveClass('hover:shadow-xl');
      expect(container.firstChild).toHaveClass('transition-shadow');
    });
  });

  describe('TrustBadges Component', () => {
    it('renders all trust badges', () => {
      render(<TrustBadges />);

      expect(screen.getByText('Chrome Web Store')).toBeInTheDocument();
      expect(screen.getByText('SSL Encrypted')).toBeInTheDocument();
      expect(screen.getByText('GDPR Compliant')).toBeInTheDocument();
      expect(screen.getByText('AWS Infrastructure')).toBeInTheDocument();
    });

    it('displays badge descriptions', () => {
      render(<TrustBadges />);

      expect(screen.getByText('Verified Publisher')).toBeInTheDocument();
      expect(screen.getByText('Secure Connection')).toBeInTheDocument();
      expect(screen.getByText('Privacy Protected')).toBeInTheDocument();
      expect(screen.getByText('Enterprise Grade')).toBeInTheDocument();
    });

    it('has proper grid layout', () => {
      const { container } = render(<TrustBadges />);

      expect(container.firstChild).toHaveClass('grid');
      expect(container.firstChild).toHaveClass('grid-cols-2');
    });
  });

  describe('SocialProof Section', () => {
    it('renders section with proper heading', () => {
      render(<SocialProof />);

      expect(screen.getByText('Trusted by Teams Worldwide')).toBeInTheDocument();
    });

    it('includes all subsections', () => {
      render(<SocialProof />);

      expect(screen.getByText('What Our Users Say')).toBeInTheDocument();
      expect(screen.getByText('Built with Security & Trust')).toBeInTheDocument();
      expect(screen.getByText('Documents Created')).toBeInTheDocument();
    });

    it('renders privacy links', () => {
      render(<SocialProof />);

      expect(screen.getByText('Privacy Policy')).toBeInTheDocument();
      expect(screen.getByText('Terms of Service')).toBeInTheDocument();
      expect(screen.getByText('GDPR Compliance')).toBeInTheDocument();
      expect(screen.getByText('Cookie Policy')).toBeInTheDocument();
    });

    it('has proper accessibility attributes', () => {
      render(<SocialProof />);

      expect(screen.getByLabelText('social-proof-heading')).toBeInTheDocument();
    });

    it('has proper responsive classes', () => {
      const { container } = render(<SocialProof />);

      expect(container.firstChild).toHaveClass('py-16');
      expect(container.firstChild).toHaveClass('md:py-24');
    });
  });

  describe('Responsive Design', () => {
    it('adapts to different screen sizes', () => {
      const { container } = render(<SocialProof />);

      // Check for responsive classes
      const hasResponsiveClasses = container.innerHTML.includes('md:') ||
                                 container.innerHTML.includes('lg:');
      expect(hasResponsiveClasses).toBe(true);
    });

    it('has proper breakpoints for testimonial grid', () => {
      const { container } = render(<SocialProof />);

      const testimonialGrid = container.querySelector('.grid');
      expect(testimonialGrid?.className).toContain('grid-cols-1');
      expect(testimonialGrid?.className).toContain('md:grid-cols-3');
    });
  });
});