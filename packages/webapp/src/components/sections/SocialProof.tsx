import React from 'react';
import { motion } from 'framer-motion';
import { socialProofVariants, containerVariants } from '../../animations/social-proof';
import { useInView } from '../../hooks/useInView';
import Testimonial from '../ui/Testimonial';
import Statistics from '../ui/Statistics';
import TrustBadges from '../ui/TrustBadges';

const SocialProof: React.FC = () => {
  const [sectionRef, isSectionInView] = useInView({ threshold: 0.1 });

  const testimonials = [
    {
      quote: "docs-it has transformed how our team creates documentation. What used to take hours now takes minutes. The automated screenshots and step-by-step instructions are incredibly accurate.",
      author: "Sarah Chen",
      role: "Project Manager",
      company: "TechStart Inc.",
      rating: 5,
    },
    {
      quote: "As a solo consultant, I need professional documentation without the enterprise price tag. docs-it gives me exactly that - polished docs that impress my clients.",
      author: "Michael Rodriguez",
      role: "Senior Consultant",
      company: "MR Consulting",
      rating: 5,
    },
    {
      quote: "The Chrome extension makes it so easy to document workflows. I record once and get perfect documentation every time. Our onboarding process has improved dramatically.",
      author: "Emily Johnson",
      role: "QA Engineer",
      company: "Innovation Labs",
      rating: 4,
    },
  ];

  return (
    <section
      ref={sectionRef}
      className="py-16 md:py-24 bg-gray-50"
      aria-labelledby="social-proof-heading"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          variants={socialProofVariants}
          initial="hidden"
          animate={isSectionInView ? "visible" : "hidden"}
          className="text-center mb-16"
        >
          <h2
            id="social-proof-heading"
            className="text-3xl md:text-4xl font-bold text-gray-900 mb-4"
          >
            Trusted by Teams Worldwide
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Join thousands of professionals who are creating better documentation, faster
          </p>
        </motion.div>

        {/* Statistics Section */}
        <div className="mb-16">
          <Statistics />
        </div>

        {/* Testimonials Section */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={isSectionInView ? "visible" : "hidden"}
          className="mb-16"
        >
          <h3 className="text-2xl font-bold text-center text-gray-900 mb-8">
            What Our Users Say
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Testimonial
                key={testimonial.author}
                quote={testimonial.quote}
                author={testimonial.author}
                role={testimonial.role}
                company={testimonial.company}
                rating={testimonial.rating}
                index={index}
                isInView={isSectionInView}
              />
            ))}
          </div>
        </motion.div>

        {/* Trust Badges Section */}
        <motion.div
          variants={socialProofVariants}
          initial="hidden"
          animate={isSectionInView ? "visible" : "hidden"}
        >
          <div className="text-center mb-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              Built with Security & Trust
            </h3>
            <p className="text-gray-600">
              Enterprise-grade security and reliability you can count on
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <TrustBadges />
          </div>

          {/* Privacy Links */}
          <div className="mt-8 text-center text-sm text-gray-600">
            <div className="flex flex-wrap justify-center gap-4">
              <a
                href="/privacy"
                className="hover:text-blue-600 transition-colors duration-200"
                aria-label="Read our Privacy Policy"
              >
                Privacy Policy
              </a>
              <span aria-hidden="true">•</span>
              <a
                href="/terms"
                className="hover:text-blue-600 transition-colors duration-200"
                aria-label="Read our Terms of Service"
              >
                Terms of Service
              </a>
              <span aria-hidden="true">•</span>
              <a
                href="/gdpr"
                className="hover:text-blue-600 transition-colors duration-200"
                aria-label="Read our GDPR Compliance information"
              >
                GDPR Compliance
              </a>
              <span aria-hidden="true">•</span>
              <a
                href="/cookies"
                className="hover:text-blue-600 transition-colors duration-200"
                aria-label="Read our Cookie Policy"
              >
                Cookie Policy
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default SocialProof;