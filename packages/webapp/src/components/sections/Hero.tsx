import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '../ui';
import {
  heroContainerVariants,
  heroHeadlineVariants,
  heroSubheadlineVariants,
  heroCTAVariants,
  heroMockupVariants,
  heroFloatingVariants,
  scrollIndicatorVariants,
  scrollBounceVariants,
} from '../../animations/hero';

export interface HeroProps {
  className?: string;
}

const Hero: React.FC<HeroProps> = ({ className = '' }) => {
  const handleGetStarted = () => {
    // TODO: Implement navigation to registration/onboarding
    console.log('Get Started clicked');
  };

  const handleWatchDemo = () => {
    // TODO: Implement demo modal or video
    console.log('Watch Demo clicked');
  };

  const handleScrollToContent = () => {
    const contentSection = document.getElementById('features');
    if (contentSection) {
      contentSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className={`relative min-h-screen flex items-center justify-center overflow-hidden ${className}`}>
      {/* Animated Background Elements */}
      <div className="absolute inset-0 bg-gradient-to-br from-white via-neutral-50 to-primary-50">
        <motion.div
          className="absolute inset-0 opacity-40"
          style={{
            background: 'radial-gradient(circle at 20% 80%, rgba(0, 102, 204, 0.1) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(0, 102, 204, 0.05) 0%, transparent 50%)',
          }}
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.4, 0.6, 0.4],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />

        {/* Floating particles */}
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-primary-200 rounded-full"
            style={{
              left: `${20 + i * 15}%`,
              top: `${30 + (i % 3) * 20}%`,
            }}
            animate={{
              y: [-10, -20, -10],
              opacity: [0.3, 0.8, 0.3],
              scale: [1, 1.2, 1],
            }}
            transition={{
              duration: 3 + i * 0.5,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: i * 0.5,
            }}
          />
        ))}
      </div>

      <div className="container relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center min-h-screen py-20">
          {/* Content Column */}
          <motion.div
            className="text-center lg:text-left order-2 lg:order-1"
            variants={heroContainerVariants}
            initial="initial"
            animate="animate"
          >
            {/* Main Headline */}
            <motion.div
              variants={heroHeadlineVariants}
              className="overflow-hidden"
            >
              <h1 className="text-hero text-primary mb-6 leading-tight">
                Transform Your
                <motion.span
                  className="block text-gradient bg-gradient-to-r from-primary-600 to-primary-400 bg-clip-text text-transparent"
                  animate={{
                    backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
                  }}
                  transition={{
                    duration: 5,
                    repeat: Infinity,
                    ease: 'linear',
                  }}
                  style={{
                    backgroundSize: '200% 200%',
                  }}
                >
                  Documentation
                </motion.span>
                Workflow
              </h1>
            </motion.div>

            {/* Sub-headline */}
            <motion.p
              variants={heroSubheadlineVariants}
              className="text-body-large text-secondary mb-8 max-w-2xl lg:max-w-none leading-relaxed"
            >
              Capture, organize, and share professional documentation with intelligent
              screenshot management, automated workflows, and seamless collaboration tools.
              <span className="block mt-2 text-primary font-medium">
                Trusted by 10,000+ professionals worldwide.
              </span>
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              variants={heroCTAVariants}
              className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mb-8"
            >
              <Button
                size="lg"
                className="text-base px-8 py-4 shadow-lg hover:shadow-xl"
                onClick={handleGetStarted}
                aria-label="Start your free trial of docs-it"
              >
                <span className="mr-2">🚀</span>
                Start Free Trial
              </Button>

              <Button
                variant="outline"
                size="lg"
                className="text-base px-8 py-4 border-2 hover:bg-primary-50"
                onClick={handleWatchDemo}
                aria-label="Watch product demonstration video"
              >
                <span className="mr-2">▶️</span>
                Watch Demo
              </Button>
            </motion.div>

            {/* Trust Indicators */}
            <motion.div
              variants={heroCTAVariants}
              className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-6 text-sm text-secondary"
            >
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 border-2 border-white flex items-center justify-center text-white text-xs font-medium"
                    >
                      {i}
                    </div>
                  ))}
                </div>
                <span>10,000+ users</span>
              </div>

              <div className="flex items-center gap-1">
                <span>⭐⭐⭐⭐⭐</span>
                <span>4.9/5 rating</span>
              </div>

              <div className="flex items-center gap-2">
                <span>✅</span>
                <span>No credit card required</span>
              </div>
            </motion.div>
          </motion.div>

          {/* Visual Column */}
          <motion.div
            className="order-1 lg:order-2 flex justify-center"
            variants={heroMockupVariants}
            initial="initial"
            animate="animate"
          >
            <motion.div
              className="relative max-w-lg w-full"
              variants={heroFloatingVariants}
              animate="animate"
            >
              {/* Main Product Mockup */}
              <div className="relative">
                {/* Browser Window Frame */}
                <div className="bg-white rounded-lg shadow-2xl overflow-hidden border border-neutral-200">
                  {/* Browser Header */}
                  <div className="bg-neutral-100 px-4 py-3 flex items-center gap-2 border-b border-neutral-200">
                    <div className="flex gap-2">
                      <div className="w-3 h-3 rounded-full bg-error-400"></div>
                      <div className="w-3 h-3 rounded-full bg-warning-400"></div>
                      <div className="w-3 h-3 rounded-full bg-success-400"></div>
                    </div>
                    <div className="flex-1 text-center">
                      <div className="bg-white rounded px-3 py-1 text-xs text-secondary inline-block">
                        docs-it.com/dashboard
                      </div>
                    </div>
                  </div>

                  {/* Dashboard Content */}
                  <div className="p-6 bg-gradient-to-br from-white to-neutral-50">
                    <div className="space-y-4">
                      {/* Header */}
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold text-primary">Recent Documents</h3>
                        <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
                          <span className="text-white text-sm">+</span>
                        </div>
                      </div>

                      {/* Document Cards */}
                      {[1, 2, 3].map((i) => (
                        <motion.div
                          key={i}
                          className="bg-white rounded-lg p-4 shadow-sm border border-neutral-200 flex items-center gap-3"
                          animate={{
                            y: [0, -2, 0],
                          }}
                          transition={{
                            duration: 2,
                            repeat: Infinity,
                            delay: i * 0.3,
                            ease: 'easeInOut',
                          }}
                        >
                          <div className="w-12 h-12 bg-gradient-to-br from-primary-100 to-primary-200 rounded-lg flex items-center justify-center">
                            <span className="text-primary-600 font-medium">📄</span>
                          </div>
                          <div className="flex-1">
                            <div className="h-3 bg-neutral-200 rounded mb-2" style={{ width: `${60 + i * 10}%` }}></div>
                            <div className="h-2 bg-neutral-100 rounded" style={{ width: '40%' }}></div>
                          </div>
                        </motion.div>
                      ))}

                      {/* Stats */}
                      <div className="grid grid-cols-3 gap-3 pt-4">
                        {['Screenshots', 'Documents', 'Exports'].map((label, i) => (
                          <div key={label} className="text-center">
                            <motion.div
                              className="text-xl font-bold text-primary"
                              animate={{
                                scale: [1, 1.1, 1],
                              }}
                              transition={{
                                duration: 2,
                                repeat: Infinity,
                                delay: i * 0.5,
                              }}
                            >
                              {[247, 89, 156][i]}
                            </motion.div>
                            <div className="text-xs text-secondary">{label}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Floating Screenshots */}
                <motion.div
                  className="absolute -top-4 -right-4 w-16 h-16 bg-white rounded-lg shadow-lg border border-neutral-200 p-2"
                  animate={{
                    rotate: [0, 5, 0],
                    y: [-3, 3, -3],
                  }}
                  transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                >
                  <div className="w-full h-full bg-gradient-to-br from-primary-100 to-primary-200 rounded flex items-center justify-center">
                    <span className="text-primary-600 text-xs">📸</span>
                  </div>
                </motion.div>

                <motion.div
                  className="absolute -bottom-6 -left-6 w-20 h-16 bg-white rounded-lg shadow-lg border border-neutral-200 p-2"
                  animate={{
                    rotate: [0, -3, 0],
                    x: [-2, 2, -2],
                  }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: 1,
                  }}
                >
                  <div className="w-full h-full bg-gradient-to-br from-success-100 to-success-200 rounded flex items-center justify-center">
                    <span className="text-success-600 text-xs">✅</span>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2 cursor-pointer"
          variants={scrollIndicatorVariants}
          initial="initial"
          animate="animate"
          onClick={handleScrollToContent}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
        >
          <motion.div
            className="flex flex-col items-center gap-2 text-secondary hover:text-primary transition-colors"
            variants={scrollBounceVariants}
            animate="animate"
          >
            <span className="text-sm font-medium">Scroll to explore</span>
            <div className="w-6 h-10 border-2 border-current rounded-full flex justify-center">
              <motion.div
                className="w-1 h-3 bg-current rounded-full mt-2"
                animate={{
                  y: [0, 6, 0],
                  opacity: [1, 0.3, 1],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;