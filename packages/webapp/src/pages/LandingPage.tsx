import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button, Card } from '../components/ui';
import { Hero, ProductDemo, ProblemSolution, Features, SocialProof, Pricing, FAQ } from '../components/sections';
import { pageVariants, staggerContainerVariants, staggerItemVariants } from '../animations';
import { animationOptimizer, PerformanceMetrics } from '../utils/performance';
import { Link } from 'react-router-dom';

function LandingPage() {
  useEffect(() => {
    // Initialize performance monitoring
    PerformanceMetrics.mark('app-start');

    // Cleanup performance monitoring on unmount
    return () => {
      animationOptimizer.cleanup();
    };
  }, []);

  return (
    <motion.div
      className="min-h-screen bg-background-primary"
      variants={pageVariants}
      initial="initial"
      animate="animate"
    >
      {/* Skip Link for Accessibility */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Header */}
      <header className="glass-nav sticky top-0 z-50">
        <div className="container">
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center space-x-2">
              <h1 className="text-h2 text-primary font-serif">docs-it</h1>
            </div>
            <nav aria-label="Main navigation">
              <div className="flex items-center space-x-4">
                <Button variant="ghost" size="sm">Features</Button>
                <Button variant="ghost" size="sm">Pricing</Button>
                <Link to="/login">
                    <Button variant="outline" size="sm">Sign In</Button>
                </Link>
                <Button size="sm">Get Started</Button>
              </div>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <Hero />

      {/* Product Demo Section */}
      <ProductDemo />

      {/* Problem/Solution Section */}
      {/* <ProblemSolution /> */}

      {/* Features Section */}
      {/* <Features /> */}

      {/* Social Proof Section */}
      <SocialProof />

      {/* Pricing Section */}
      <Pricing />

      {/* FAQ Section */}
      <FAQ />

      {/* Main Content */}
      <main id="main-content">
        <div className="container">

          {/* Call to Action */}
          <motion.section
            className="section text-center"
            variants={staggerContainerVariants}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true, amount: 0.5 }}
          >
            <motion.div variants={staggerItemVariants}>
              <Card variant="glass" className="p-12 max-w-4xl mx-auto">
                <h2 className="text-h1 text-primary mb-4">Ready to Get Started?</h2>
                <p className="text-body-large text-secondary mb-8">
                  Join thousands of professionals who trust docs-it for their documentation needs
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button size="lg" className="hover-lift">
                    Start Your Free Trial
                  </Button>
                  <Button variant="outline" size="lg" className="hover-lift">
                    Contact Sales
                  </Button>
                </div>
              </Card>
            </motion.div>
          </motion.section>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-16 py-12 bg-background-secondary">
        <div className="container">
          <div className="text-center">
            <p className="text-caption text-secondary">
              © 2024 docs-it. Built with our comprehensive design system.
            </p>
          </div>
        </div>
      </footer>
    </motion.div>
  );
}

export default LandingPage;