/**
 * FeatureCard Component
 * Interactive feature card with hover animations and expandable details
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from './Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './Card';
import {
  featureCardVariants,
  featureIconVariants,
  featureHighlightVariants,
  benefitTextVariants,
  ctaButtonVariants,
} from '../../animations/features';

export interface FeatureCardProps {
  title: string;
  description: string;
  benefits: string[];
  icon: React.ReactNode;
  detailedDescription?: string;
  metrics?: {
    label: string;
    value: string;
    improvement?: string;
  };
  className?: string;
  onLearnMore?: () => void;
}

export const FeatureCard: React.FC<FeatureCardProps> = ({
  title,
  description,
  benefits,
  icon,
  detailedDescription,
  metrics,
  className = '',
  onLearnMore,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const handleCardClick = () => {
    setIsExpanded(!isExpanded);
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleCardClick();
    }
  };

  return (
    <motion.div
      variants={featureCardVariants}
      whileHover="hover"
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className={`relative ${className}`}
    >
      <Card
        hover
        className={`h-full cursor-pointer transition-all duration-300 ${
          isExpanded ? 'ring-2 ring-primary' : ''
        }`}
        onClick={handleCardClick}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="button"
        aria-expanded={isExpanded}
        aria-label={`Feature: ${title}. Click to ${isExpanded ? 'collapse' : 'expand'} details.`}
      >
        <CardHeader className="text-center">
          {/* Feature Icon */}
          <motion.div
            variants={featureIconVariants}
            animate={isHovered ? 'hover' : 'animate'}
            className="flex justify-center mb-4"
          >
            <div className="w-16 h-16 flex items-center justify-center text-primary text-3xl">
              {icon}
            </div>
          </motion.div>

          {/* Feature Title */}
          <CardTitle className="text-xl mb-2">{title}</CardTitle>

          {/* Feature Description */}
          <CardDescription className="text-center">
            {description}
          </CardDescription>
        </CardHeader>

        <CardContent>
          {/* Benefits List */}
          <motion.div
            variants={benefitTextVariants}
            className="mb-4"
          >
            <ul className="space-y-2 text-sm text-secondary">
              {benefits.map((benefit, index) => (
                <li key={index} className="flex items-start">
                  <span className="text-primary mr-2 mt-1">✓</span>
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Metrics Display */}
          {metrics && (
            <motion.div
              variants={benefitTextVariants}
              className="mb-4 p-3 bg-background-secondary rounded-lg"
            >
              <div className="text-center">
                <div className="text-lg font-semibold text-primary">
                  {metrics.value}
                </div>
                <div className="text-sm text-secondary">{metrics.label}</div>
                {metrics.improvement && (
                  <div className="text-xs text-success mt-1">
                    {metrics.improvement} improvement
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Expandable Details */}
          <AnimatePresence>
            {isExpanded && detailedDescription && (
              <motion.div
                variants={featureHighlightVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="mt-4 p-4 border border-primary/20 rounded-lg bg-primary/5"
              >
                <p className="text-sm text-secondary mb-4">
                  {detailedDescription}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Call to Action */}
          <motion.div
            variants={ctaButtonVariants}
            whileHover="hover"
            whileTap="tap"
            className="mt-4"
          >
            <Button
              variant="ghost"
              size="sm"
              className="w-full"
              onClick={(e) => {
                e.stopPropagation();
                onLearnMore?.();
              }}
              aria-label={`Learn more about ${title}`}
            >
              {isExpanded ? 'Learn More' : 'View Details'}
            </Button>
          </motion.div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default FeatureCard;