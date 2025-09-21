/**
 * Features Section Component
 * Showcase of key product features with interactive cards
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FeatureCard } from '../ui/FeatureCard';
import {
  featuresContainerVariants,
  gridVariants,
  scrollRevealVariants,
} from '../../animations/features';
import { useInView } from '../../hooks/useInView';
import { PerformanceMetrics } from '../../utils/performance';

// Feature icons (using SVG for scalability)
const RecordIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 14c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4z"/>
  </svg>
);

const CameraIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
    <path d="M9 3L7.17 5H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2h-3.17L15 3H9zm3 15c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z"/>
  </svg>
);

const DocumentIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
    <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/>
  </svg>
);

const ExportIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
    <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/>
    <path d="M8,12H16V14H8V12M8,16H13V18H8V16Z"/>
  </svg>
);

const StarIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,17.27L18.18,21L16.54,13.97L22,9.24L14.81,8.62L12,2L9.19,8.62L2,9.24L7.46,13.97L5.82,21L12,17.27Z"/>
  </svg>
);

const TemplateIcon = () => (
  <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
    <path d="M5,3C3.89,3 3,3.89 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3H5M5,5H19V19H5V5M7,7V9H17V7H7M7,11V13H17V11H7M7,15V17H14V15H7Z"/>
  </svg>
);

export interface FeaturesProps {
  className?: string;
}

const Features: React.FC<FeaturesProps> = ({ className = '' }) => {
  const [ref, isInView] = useInView({ threshold: 0.2 });
  const [selectedFeature, setSelectedFeature] = useState<number | null>(null);

  useEffect(() => {
    if (isInView) {
      PerformanceMetrics.mark('features-section-viewed');
    }
  }, [isInView]);

  const features = [
    {
      title: 'Chrome Extension Recording',
      description: 'One-click recording directly in your browser with intelligent interaction capture',
      benefits: [
        'Install from Chrome Web Store in seconds',
        'Works on any website or web application',
        'Captures clicks, typing, and navigation automatically',
        'No additional software required'
      ],
      icon: <RecordIcon />,
      detailedDescription: 'Our Chrome extension seamlessly integrates with your workflow, recording every interaction with surgical precision. From form submissions to complex multi-step processes, capture it all with a single click.',
      metrics: {
        label: 'Setup Time',
        value: '< 30 seconds',
        improvement: '95%'
      }
    },
    {
      title: 'Automatic Screenshot Capture',
      description: 'Smart screenshot technology that captures the perfect frame at every step',
      benefits: [
        'Intelligent cropping and enhancement',
        'High-quality screenshots automatically',
        'Context-aware capture timing',
        'Optimized for documentation clarity'
      ],
      icon: <CameraIcon />,
      detailedDescription: 'Advanced screenshot technology automatically captures the most relevant parts of your screen, with intelligent cropping and enhancement to ensure crystal-clear documentation every time.',
      metrics: {
        label: 'Manual Screenshots Eliminated',
        value: '100%',
        improvement: '100%'
      }
    },
    {
      title: 'Smart Document Generation',
      description: 'AI-powered step-by-step instructions that write themselves',
      benefits: [
        'Automatic step descriptions',
        'Professional formatting',
        'Consistent documentation style',
        'Editable and refinable output'
      ],
      icon: <DocumentIcon />,
      detailedDescription: 'Our AI engine analyzes your recorded interactions and generates clear, professional step-by-step documentation that reads naturally and follows best practices for technical writing.',
      metrics: {
        label: 'Documentation Speed',
        value: '70% faster',
        improvement: '70%'
      }
    },
    {
      title: 'Multiple Export Formats',
      description: 'Export your documentation in the format that works best for your team',
      benefits: [
        'PDF with professional templates',
        'Microsoft Word documents',
        'Shareable web links',
        'Custom branding options'
      ],
      icon: <ExportIcon />,
      detailedDescription: 'Whether you need a PDF for compliance, a Word document for collaboration, or a web link for instant sharing, we provide multiple export options with professional templates.',
      metrics: {
        label: 'Export Formats',
        value: '3+',
        improvement: 'Unlimited'
      }
    },
    {
      title: 'Freemium Model',
      description: 'Try before you buy with 3 free documentation sessions',
      benefits: [
        '3 free uses to get started',
        'No credit card required',
        'Full feature access during trial',
        'Affordable subscription plans'
      ],
      icon: <StarIcon />,
      detailedDescription: 'Experience the full power of docs-it with 3 completely free documentation sessions. No hidden limitations, no credit card required - just install and start creating professional documentation.',
      metrics: {
        label: 'Free Trial Value',
        value: '$60',
        improvement: '100%'
      }
    },
    {
      title: 'Professional Templates',
      description: 'Polished documentation templates that represent your team professionally',
      benefits: [
        'Multiple professional themes',
        'Consistent branding throughout',
        'Customizable styling options',
        'Enterprise-ready appearance'
      ],
      icon: <TemplateIcon />,
      detailedDescription: 'Choose from a variety of professional templates designed to make your documentation look polished and trustworthy, whether you\'re documenting for internal teams or external clients.',
      metrics: {
        label: 'Professional Templates',
        value: '10+',
        improvement: 'Unlimited'
      }
    }
  ];

  const handleFeatureLearnMore = (index: number) => {
    setSelectedFeature(selectedFeature === index ? null : index);
    PerformanceMetrics.mark(`feature-${index}-expanded`);
  };

  return (
    <motion.section
      ref={ref}
      id="features"
      className={`section-lg ${className}`}
      variants={scrollRevealVariants}
      initial="initial"
      animate={isInView ? "animate" : "initial"}
      aria-labelledby="features-heading"
    >
      <div className="container">
        {/* Section Header */}
        <motion.div
          variants={scrollRevealVariants}
          className="text-center mb-16"
        >
          <h2 id="features-heading" className="text-h1 text-primary mb-4">
            Powerful Features That Save Time
          </h2>
          <p className="text-body-large text-secondary max-w-3xl mx-auto">
            Everything you need to create professional documentation in minutes, not hours.
            Our comprehensive feature set is designed for teams who value efficiency and quality.
          </p>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          variants={featuresContainerVariants}
          initial="initial"
          animate={isInView ? "animate" : "initial"}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {features.map((feature, index) => (
            <motion.div
              key={index}
              variants={gridVariants}
              className="flex"
            >
              <FeatureCard
                title={feature.title}
                description={feature.description}
                benefits={feature.benefits}
                icon={feature.icon}
                detailedDescription={feature.detailedDescription}
                metrics={feature.metrics}
                onLearnMore={() => handleFeatureLearnMore(index)}
                className="w-full"
              />
            </motion.div>
          ))}
        </motion.div>

        {/* Features Summary */}
        <motion.div
          variants={scrollRevealVariants}
          className="text-center mt-16"
        >
          <p className="text-body text-secondary mb-8 max-w-2xl mx-auto">
            Join thousands of professionals who have transformed their documentation process.
            Start creating professional documentation in under 5 minutes.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="btn-primary btn-lg hover-lift"
              onClick={() => PerformanceMetrics.mark('features-cta-clicked')}
              aria-label="Start your free trial"
            >
              Start Your Free Trial
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="btn-outline btn-lg hover-lift"
              aria-label="Watch demo video"
            >
              Watch Demo
            </motion.button>
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
};

export default Features;