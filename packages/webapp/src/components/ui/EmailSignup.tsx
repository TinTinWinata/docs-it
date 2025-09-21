import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { formVariants } from '../../animations/pricing';
import { useInView } from '../../hooks/useInView';
import CTAButton from './CTAButton';

interface EmailSignupProps {
  className?: string;
}

const EmailSignup: React.FC<EmailSignupProps> = ({ className = '' }) => {
  const [sectionRef, isInView] = useInView({ threshold: 0.3 });
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateEmail(email)) {
      setErrorMessage('Please enter a valid email address');
      return;
    }

    setIsLoading(true);
    setStatus('idle');
    setErrorMessage('');

    try {
      // Simulate API call - replace with actual integration
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Simulate success
      setStatus('success');
      setEmail('');
    } catch (error) {
      setStatus('error');
      setErrorMessage('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (status === 'success') {
    return (
      <motion.div
        ref={sectionRef}
        variants={formVariants}
        initial="hidden"
        animate={isInView ? "visible" : "hidden"}
        className={`text-center p-6 bg-blue-50 rounded-lg border border-blue-200 ${className}`}
      >
        <div className="text-blue-600 mb-4">
          <svg
            className="w-12 h-12 mx-auto"
            fill="currentColor"
            viewBox="0 0 20 20"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
              clipRule="evenodd"
            />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-blue-900 mb-2">
          Welcome aboard!
        </h3>
        <p className="text-blue-700 mb-4">
          Check your email for next steps and get ready to create amazing documentation.
        </p>
        <button
          onClick={() => setStatus('idle')}
          className="text-blue-600 hover:text-blue-700 font-medium"
        >
          Sign up another email
        </button>
      </motion.div>
    );
  }

  return (
    <motion.div
      ref={sectionRef}
      variants={formVariants}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      className={`bg-white rounded-lg shadow-sm border border-gray-200 p-6 ${className}`}
    >
      <div className="text-center mb-6">
        <h3 className="text-2xl font-bold text-gray-900 mb-2">
          Get Early Access
        </h3>
        <p className="text-gray-600">
          Be the first to try docs-it and get exclusive early-bird pricing
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
            Email Address
          </label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
            required
            aria-required="true"
            aria-invalid={!!errorMessage}
            aria-describedby={errorMessage ? "email-error" : undefined}
          />
          {errorMessage && (
            <p id="email-error" className="mt-1 text-sm text-orange-600" role="alert">
              {errorMessage}
            </p>
          )}
        </div>

        <div className="text-xs text-gray-500 text-center">
          By signing up, you agree to our{' '}
          <a href="/privacy" className="text-blue-600 hover:text-blue-700">
            Privacy Policy
          </a>{' '}
          and{' '}
          <a href="/terms" className="text-blue-600 hover:text-blue-700">
            Terms of Service
          </a>
        </div>

        <CTAButton
          type="submit"
          variant="primary"
          size="lg"
          className="w-full"
          disabled={isLoading}
        >
          {isLoading ? 'Signing up...' : 'Get Early Access'}
        </CTAButton>
      </form>

      {status === 'error' && (
        <div className="mt-4 p-3 bg-orange-50 border border-orange-200 rounded-lg">
          <p className="text-sm text-orange-700 text-center">
            {errorMessage || 'Something went wrong. Please try again.'}
          </p>
        </div>
      )}
    </motion.div>
  );
};

export default EmailSignup;