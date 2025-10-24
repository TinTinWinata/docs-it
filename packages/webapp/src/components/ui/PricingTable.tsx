import React from 'react';
import { motion } from 'framer-motion';
import { pricingCardVariants, featureItemVariants } from '../../animations/pricing';
import { useInView } from '../../hooks/useInView';
import CTAButton from './CTAButton';

interface PricingPlan {
  name: string;
  price: string;
  period?: string;
  description: string;
  features: string[];
  highlighted?: boolean;
  ctaText: string;
  ctaHref: string;
  badge?: string;
}

interface PricingTableProps {
  className?: string;
}

const PricingTable: React.FC<PricingTableProps> = ({ className = '' }) => {
  const [sectionRef, isInView] = useInView({ threshold: 0.2 });

  const plans: PricingPlan[] = [
    {
      name: 'Free',
      price: '$0',
      description: 'Perfect for trying out docs-it',
      features: [
        '3 document creations',
        'Basic PDF export',
        'Web dashboard access',
        'Community support',
        'Chrome extension included',
      ],
      ctaText: 'Get Started Free',
      ctaHref: '/signup?plan=free',
    },
    {
      name: 'Pro',
      price: '$9',
      period: '/month',
      description: 'For professionals and teams',
      features: [
        'Unlimited document creation',
        'Advanced export formats (PDF, Word, HTML)',
        'Priority email support',
        'Advanced templates',
        'Team collaboration features',
        'Version history',
        'Custom branding',
      ],
      highlighted: true,
      badge: 'Most Popular',
      ctaText: 'Start Free Trial',
      ctaHref: '/signup?plan=pro',
    },
  ];

  const FeatureItem: React.FC<{ feature: string; index: number }> = ({ feature, index }) => (
    <motion.li
      custom={index}
      variants={featureItemVariants}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      className="flex items-center space-x-2 text-sm text-gray-700"
    >
      <svg
        className="w-4 h-4 text-blue-500 flex-shrink-0"
        fill="currentColor"
        viewBox="0 0 20 20"
        aria-hidden="true"
      >
        <path
          fillRule="evenodd"
          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
          clipRule="evenodd"
        />
      </svg>
      <span>{feature}</span>
    </motion.li>
  );

  return (
    <div ref={sectionRef} className={`max-w-5xl mx-auto ${className}`}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
        {plans.map((plan, planIndex) => (
          <motion.div
            key={plan.name}
            ref={sectionRef}
            custom={planIndex}
            variants={pricingCardVariants}
            initial="hidden"
            animate={isInView ? "visible" : "hidden"}
            whileHover={!plan.highlighted ? "hover" : undefined}
            className={`relative rounded-2xl p-8 ${
              plan.highlighted
                ? 'bg-blue-50 border-2 border-blue-200 transform lg:scale-105'
                : 'bg-white border border-gray-200'
            }`}
          >
            {/* Most Popular Badge */}
            {plan.badge && (
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                <span className="bg-blue-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
                  {plan.badge}
                </span>
              </div>
            )}

            {/* Plan Header */}
            <div className="text-center mb-6">
              <h3 className={`text-2xl font-bold mb-2 ${
                plan.highlighted ? 'text-blue-900' : 'text-gray-900'
              }`}>
                {plan.name}
              </h3>
              <div className="mb-2">
                <span className={`text-4xl font-bold ${
                  plan.highlighted ? 'text-blue-900' : 'text-gray-900'
                }`}>
                  {plan.price}
                </span>
                {plan.period && (
                  <span className={`text-lg ${
                    plan.highlighted ? 'text-blue-700' : 'text-gray-600'
                  }`}>
                    {plan.period}
                  </span>
                )}
              </div>
              <p className={`text-sm ${
                plan.highlighted ? 'text-blue-700' : 'text-gray-600'
              }`}>
                {plan.description}
              </p>
            </div>

            {/* Features List */}
            <div className="mb-8">
              <ul className="space-y-3">
                {plan.features.map((feature, featureIndex) => (
                  <FeatureItem
                    key={feature}
                    feature={feature}
                    index={featureIndex}
                  />
                ))}
              </ul>
            </div>

            {/* CTA Button */}
            <div className="text-center">
              <CTAButton
                variant={plan.highlighted ? 'primary' : 'secondary'}
                size="lg"
                href={plan.ctaHref}
                className="w-full"
              >
                {plan.ctaText}
              </CTAButton>
            </div>

            {/* Value Proposition */}
            {plan.highlighted && (
              <div className="mt-6 text-center">
                <p className="text-sm text-blue-700 font-medium">
                  Save 82% compared to enterprise solutions
                </p>
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default PricingTable;