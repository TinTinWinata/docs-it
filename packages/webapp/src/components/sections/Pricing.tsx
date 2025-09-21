import React from 'react';
import { motion } from 'framer-motion';
import { pricingVariants, containerVariants } from '../../animations/pricing';
import { useInView } from '../../hooks/useInView';
import PricingTable from '../ui/PricingTable';
import EmailSignup from '../ui/EmailSignup';
import CTAButton from '../ui/CTAButton';

const Pricing: React.FC = () => {
  const [sectionRef, isSectionInView] = useInView({ threshold: 0.1 });

  const competitiveComparison = [
    {
      feature: 'Free Plan',
      docsIt: '3 free uses',
      competitors: 'No free plan',
    },
    {
      feature: 'Monthly Cost',
      docsIt: '$9/month',
      competitors: '$20-50/month',
    },
    {
      feature: 'Document Creation',
      docsIt: 'Automated screenshots',
      competitors: 'Manual screenshots required',
    },
    {
      feature: 'Chrome Extension',
      docsIt: 'Included',
      competitors: 'Enterprise only',
    },
    {
      feature: 'Export Formats',
      docsIt: 'PDF, Word, HTML',
      competitors: 'Limited formats',
    },
  ];

  return (
    <section
      ref={sectionRef}
      className="py-16 md:py-24 bg-gradient-to-b from-white to-gray-50"
      aria-labelledby="pricing-heading"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          variants={pricingVariants}
          initial="hidden"
          animate={isSectionInView ? "visible" : "hidden"}
          className="text-center mb-16"
        >
          <h2
            id="pricing-heading"
            className="text-3xl md:text-4xl font-bold text-gray-900 mb-4"
          >
            Simple, Transparent Pricing
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8">
            Get professional documentation tools at a fraction of enterprise costs.
            Start free, upgrade when you need more.
          </p>
          <div className="inline-flex items-center bg-blue-50 px-4 py-2 rounded-full">
            <svg
              className="w-5 h-5 text-blue-600 mr-2"
              fill="currentColor"
              viewBox="0 0 20 20"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M5 2a1 1 0 011 1v1h1a1 1 0 010 2H6v1a1 1 0 01-2 0V6H3a1 1 0 010-2h1V3a1 1 0 011-1zm0 10a1 1 0 011 1v1h1a1 1 0 110 2H6v1a1 1 0 11-2 0v-1H3a1 1 0 110-2h1v-1a1 1 0 011-1zM12 2a1 1 0 01.967.744L14.146 7.2 17.5 9.134a1 1 0 010 1.732l-3.354 1.935-1.18 4.455a1 1 0 01-1.933 0L9.854 12.8 6.5 10.866a1 1 0 010-1.732l3.354-1.935 1.18-4.455A1 1 0 0112 2z"
                clipRule="evenodd"
              />
            </svg>
            <span className="text-blue-700 font-medium">
              Save up to 82% compared to enterprise solutions
            </span>
          </div>
        </motion.div>

        {/* Pricing Table */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={isSectionInView ? "visible" : "hidden"}
          className="mb-16"
        >
          <PricingTable />
        </motion.div>

        {/* Competitive Comparison */}
        <motion.div
          variants={pricingVariants}
          initial="hidden"
          animate={isSectionInView ? "visible" : "hidden"}
          className="mb-16"
        >
          <div className="max-w-4xl mx-auto">
            <h3 className="text-2xl font-bold text-center text-gray-900 mb-8">
              Why docs-it is Better
            </h3>
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">
                        Feature
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-blue-600">
                        docs-it
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                        Enterprise Solutions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {competitiveComparison.map((row, index) => (
                      <motion.tr
                        key={row.feature}
                        variants={pricingVariants}
                        initial="hidden"
                        animate={isSectionInView ? "visible" : "hidden"}
                        custom={index}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">
                          {row.feature}
                        </td>
                        <td className="px-6 py-4 text-sm text-blue-600 font-medium">
                          {row.docsIt}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {row.competitors}
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Value Proposition */}
        <motion.div
          variants={pricingVariants}
          initial="hidden"
          animate={isSectionInView ? "visible" : "hidden"}
          className="mb-16"
        >
          <div className="max-w-4xl mx-auto">
            <div className="bg-blue-50 rounded-lg p-8 text-center">
              <h3 className="text-2xl font-bold text-blue-900 mb-4">
                Professional Results, Fraction of the Cost
              </h3>
              <p className="text-blue-700 mb-6 max-w-2xl mx-auto">
                Stop spending hours creating documentation manually. docs-it helps you create
                professional documentation 70% faster, at 82% less cost than enterprise alternatives.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <div className="text-3xl font-bold text-blue-900">
                  $9/month
                </div>
                <div className="text-blue-600">
                  vs $20-50/month for competitors
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Email Signup */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={isSectionInView ? "visible" : "hidden"}
          className="max-w-md mx-auto"
        >
          <EmailSignup />
        </motion.div>

        {/* Trust Indicators */}
        <motion.div
          variants={pricingVariants}
          initial="hidden"
          animate={isSectionInView ? "visible" : "hidden"}
          className="mt-16 text-center"
        >
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-sm text-gray-600">
            <div className="flex items-center">
              <svg
                className="w-4 h-4 text-green-500 mr-1"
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
              No hidden fees
            </div>
            <div className="flex items-center">
              <svg
                className="w-4 h-4 text-green-500 mr-1"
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
              Cancel anytime
            </div>
            <div className="flex items-center">
              <svg
                className="w-4 h-4 text-green-500 mr-1"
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
              30-day money-back guarantee
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Pricing;