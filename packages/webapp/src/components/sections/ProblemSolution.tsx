import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '../ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { ProgressBar, StatCard, ComparisonBar } from '../ui/DataViz';
import {
  problemSolutionContainerVariants,
  problemItemVariants,
  solutionRevealVariants,
  comparisonSlideVariants,
  painPointIconVariants,
  hierarchyRevealVariants,
  floatingVariants,
  staggeredRevealVariants,
  comparisonHoverVariants,
} from '../../animations/problem-solution';

// Problem data structure
interface Problem {
  id: string;
  title: string;
  description: string;
  icon: string;
  painPoints: string[];
  timeWasted: number;
  frustrationLevel: number;
}

interface Solution {
  id: string;
  title: string;
  description: string;
  icon: string;
  benefits: string[];
  timeSaved: number;
  efficiency: number;
}

const problems: Problem[] = [
  {
    id: 'manual-screenshots',
    title: 'Manual Screenshot Hell',
    description: 'Taking screenshots one by one, organizing them, and keeping them updated is a nightmare.',
    icon: '📸',
    painPoints: [
      'Manually capturing every step',
      'Screenshots get outdated quickly',
      'Inconsistent image quality',
      'Time-consuming organization',
    ],
    timeWasted: 45,
    frustrationLevel: 90,
  },
  {
    id: 'documentation-chaos',
    title: 'Documentation Chaos',
    description: 'Writing step-by-step instructions is tedious and error-prone, leading to incomplete docs.',
    icon: '📝',
    painPoints: [
      'Forgetting important steps',
      'Inconsistent formatting',
      'Version control nightmares',
      'Knowledge silos',
    ],
    timeWasted: 60,
    frustrationLevel: 85,
  },
  {
    id: 'collaboration-breakdown',
    title: 'Collaboration Breakdown',
    description: 'Team members struggle to share knowledge effectively, creating bottlenecks.',
    icon: '🤝',
    painPoints: [
      'Difficulty sharing processes',
      'Training new team members',
      'Lost knowledge when people leave',
      'Inconsistent procedures',
    ],
    timeWasted: 30,
    frustrationLevel: 75,
  },
  {
    id: 'cost-constraints',
    title: 'Expensive Enterprise Tools',
    description: 'Professional documentation tools cost $20-50/month per user, out of reach for small teams.',
    icon: '💰',
    painPoints: [
      'High subscription costs',
      'Feature bloat for simple needs',
      'Vendor lock-in concerns',
      'Budget constraints for SMBs',
    ],
    timeWasted: 0,
    frustrationLevel: 80,
  },
];

const solutions: Solution[] = [
  {
    id: 'auto-capture',
    title: 'Automated Screenshot Capture',
    description: 'AI automatically captures perfect screenshots at every interaction point.',
    icon: '🎯',
    benefits: [
      'Zero manual screenshot taking',
      'Consistent high quality',
      'Auto-organized by workflow',
      'Always up-to-date',
    ],
    timeSaved: 40,
    efficiency: 95,
  },
  {
    id: 'smart-docs',
    title: 'Intelligent Documentation',
    description: 'Generate professional step-by-step documentation instantly with AI.',
    icon: '🧠',
    benefits: [
      'Auto-generated instructions',
      'Professional formatting',
      'Version control built-in',
      'Collaborative editing',
    ],
    timeSaved: 55,
    efficiency: 90,
  },
  {
    id: 'easy-sharing',
    title: 'Effortless Knowledge Sharing',
    description: 'Share workflows instantly with your team through multiple export formats.',
    icon: '🚀',
    benefits: [
      'Instant team sharing',
      'Multiple export formats',
      'Searchable knowledge base',
      'Onboarding automation',
    ],
    timeSaved: 25,
    efficiency: 88,
  },
  {
    id: 'affordable-pricing',
    title: 'Affordable for Everyone',
    description: 'Professional features at a fraction of enterprise tool costs.',
    icon: '✨',
    benefits: [
      'SMB-friendly pricing',
      'No feature restrictions',
      'Transparent costs',
      'Great ROI from day one',
    ],
    timeSaved: 0,
    efficiency: 100,
  },
];

export interface ProblemSolutionProps {
  className?: string;
}

const ProblemSolution: React.FC<ProblemSolutionProps> = ({ className = '' }) => {
  const [selectedComparison, setSelectedComparison] = useState<'time' | 'efficiency' | 'cost'>('time');

  return (
    <section className={`section-lg bg-gradient-to-b from-white to-neutral-50 ${className}`}>
      <div className="container">
        <motion.div
          variants={problemSolutionContainerVariants}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true, amount: 0.1 }}
        >
          {/* Section Header */}
          <motion.div variants={hierarchyRevealVariants} className="text-center mb-16">
            <h2 className="text-h1 text-primary mb-6">
              The Documentation Problem is Real
            </h2>
            <p className="text-body-large text-secondary max-w-3xl mx-auto mb-8">
              Teams waste countless hours on manual documentation. Traditional methods are slow,
              error-prone, and expensive. It's time for a better way.
            </p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
              <StatCard
                value={135}
                label="Hours per month"
                description="Average time spent on documentation"
                icon={<span className="text-2xl">⏰</span>}
                color="error"
              />
              <StatCard
                value={73}
                label="Of teams"
                suffix="%"
                description="Struggle with outdated docs"
                icon={<span className="text-2xl">📊</span>}
                color="warning"
              />
              <StatCard
                value={45}
                label="Per user/month"
                prefix="$"
                description="Cost of enterprise tools"
                icon={<span className="text-2xl">💸</span>}
                color="error"
              />
              <StatCard
                value={6}
                label="Months"
                description="Average time to onboard"
                icon={<span className="text-2xl">🎯</span>}
                color="warning"
              />
            </div>
          </motion.div>

          {/* Problems Section */}
          <motion.div variants={hierarchyRevealVariants} className="mb-20">
            <div className="text-center mb-12">
              <h3 className="text-h2 text-primary mb-4">The Pain Points You Know Too Well</h3>
              <p className="text-body text-secondary max-w-2xl mx-auto">
                If you've ever tried to document a process manually, these frustrations will sound familiar.
              </p>
            </div>

            <motion.div
              variants={staggeredRevealVariants}
              className="grid md:grid-cols-2 gap-8"
            >
              {problems.map((problem) => (
                <motion.div
                  key={problem.id}
                  variants={problemItemVariants}
                  whileHover={comparisonHoverVariants.hover}
                  whileTap={comparisonHoverVariants.tap}
                >
                  <Card className="h-full border-l-4 border-l-error-500">
                    <CardHeader>
                      <div className="flex items-start gap-4">
                        <motion.div
                          variants={painPointIconVariants}
                          whileHover="hover"
                          className="text-4xl"
                        >
                          {problem.icon}
                        </motion.div>
                        <div className="flex-1">
                          <CardTitle className="text-error-700">{problem.title}</CardTitle>
                          <CardDescription>{problem.description}</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div>
                          <h5 className="text-sm font-semibold text-error-600 mb-2">Common Issues:</h5>
                          <ul className="space-y-1">
                            {problem.painPoints.map((point, pointIndex) => (
                              <li key={pointIndex} className="flex items-center gap-2 text-sm text-secondary">
                                <span className="w-1.5 h-1.5 bg-error-500 rounded-full"></span>
                                {point}
                              </li>
                            ))}
                          </ul>
                        </div>

                        {problem.timeWasted > 0 && (
                          <div className="pt-4 border-t border-neutral-200">
                            <ProgressBar
                              percentage={problem.frustrationLevel}
                              label="Frustration Level"
                              color="error"
                              size="sm"
                            />
                            <div className="text-sm text-error-600 font-medium mt-2">
                              ~{problem.timeWasted} minutes per document
                            </div>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          {/* Transition Section */}
          <motion.div
            variants={hierarchyRevealVariants}
            className="text-center py-16 relative"
          >
            <motion.div
              variants={floatingVariants}
              animate="animate"
              className="absolute inset-0 flex items-center justify-center opacity-10"
            >
              <div className="text-9xl">⚡</div>
            </motion.div>
            <h3 className="text-h2 text-primary mb-4 relative z-10">
              What if documentation could be automatic?
            </h3>
            <p className="text-body-large text-secondary max-w-2xl mx-auto relative z-10">
              docs-it transforms the way you create documentation. No more manual screenshots,
              no more tedious writing, no more expensive enterprise tools.
            </p>
          </motion.div>

          {/* Solutions Section */}
          <motion.div variants={hierarchyRevealVariants} className="mb-20">
            <div className="text-center mb-12">
              <h3 className="text-h2 text-primary mb-4">How docs-it Solves Everything</h3>
              <p className="text-body text-secondary max-w-2xl mx-auto">
                Our intelligent platform automates the entire documentation process,
                saving you time and delivering professional results.
              </p>
            </div>

            <motion.div
              variants={staggeredRevealVariants}
              className="grid md:grid-cols-2 gap-8"
            >
              {solutions.map((solution) => (
                <motion.div
                  key={solution.id}
                  variants={solutionRevealVariants}
                  whileHover={comparisonHoverVariants.hover}
                  whileTap={comparisonHoverVariants.tap}
                >
                  <Card className="h-full border-l-4 border-l-success-500">
                    <CardHeader>
                      <div className="flex items-start gap-4">
                        <motion.div
                          variants={painPointIconVariants}
                          whileHover="hover"
                          className="text-4xl"
                        >
                          {solution.icon}
                        </motion.div>
                        <div className="flex-1">
                          <CardTitle className="text-success-700">{solution.title}</CardTitle>
                          <CardDescription>{solution.description}</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div>
                          <h5 className="text-sm font-semibold text-success-600 mb-2">Key Benefits:</h5>
                          <ul className="space-y-1">
                            {solution.benefits.map((benefit, benefitIndex) => (
                              <li key={benefitIndex} className="flex items-center gap-2 text-sm text-secondary">
                                <span className="w-1.5 h-1.5 bg-success-500 rounded-full"></span>
                                {benefit}
                              </li>
                            ))}
                          </ul>
                        </div>

                        {solution.timeSaved > 0 && (
                          <div className="pt-4 border-t border-neutral-200">
                            <ProgressBar
                              percentage={solution.efficiency}
                              label="Efficiency Gain"
                              color="success"
                              size="sm"
                            />
                            <div className="text-sm text-success-600 font-medium mt-2">
                              Saves ~{solution.timeSaved} minutes per document
                            </div>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          {/* Comparison Section */}
          <motion.div variants={hierarchyRevealVariants} className="mb-16">
            <div className="text-center mb-12">
              <h3 className="text-h2 text-primary mb-4">The Difference is Clear</h3>
              <p className="text-body text-secondary max-w-2xl mx-auto mb-8">
                See how docs-it compares to traditional documentation methods across key metrics.
              </p>

              <div className="flex justify-center gap-2 mb-8">
                {[
                  { key: 'time', label: 'Time Savings' },
                  { key: 'efficiency', label: 'Efficiency' },
                  { key: 'cost', label: 'Cost Comparison' },
                ].map((tab) => (
                  <Button
                    key={tab.key}
                    variant={selectedComparison === tab.key ? 'primary' : 'ghost'}
                    size="sm"
                    onClick={() => setSelectedComparison(tab.key as any)}
                  >
                    {tab.label}
                  </Button>
                ))}
              </div>
            </div>

            <motion.div
              variants={comparisonSlideVariants}
              className="max-w-4xl mx-auto grid md:grid-cols-3 gap-8"
            >
              {selectedComparison === 'time' && (
                <>
                  <ComparisonBar
                    before={{ value: 110, label: 'Manual Process' }}
                    after={{ value: 7, label: 'With docs-it' }}
                    unit=" min"
                  />
                  <ComparisonBar
                    before={{ value: 45, label: 'Screenshot Taking' }}
                    after={{ value: 0, label: 'Auto-Captured' }}
                    unit=" min"
                  />
                  <ComparisonBar
                    before={{ value: 60, label: 'Writing Documentation' }}
                    after={{ value: 2, label: 'AI-Generated' }}
                    unit=" min"
                  />
                </>
              )}

              {selectedComparison === 'efficiency' && (
                <>
                  <div className="text-center">
                    <div className="text-6xl mb-4">😩</div>
                    <div className="text-h4 text-error-600 mb-2">Manual Method</div>
                    <div className="text-2xl font-bold text-error-700">25% Efficient</div>
                    <p className="text-sm text-secondary mt-2">Lots of manual work, prone to errors</p>
                  </div>
                  <div className="text-center">
                    <div className="text-6xl mb-4">⚡</div>
                    <div className="text-h4 text-primary mb-2">Semi-Automated</div>
                    <div className="text-2xl font-bold text-primary">65% Efficient</div>
                    <p className="text-sm text-secondary mt-2">Some automation, still manual steps</p>
                  </div>
                  <div className="text-center">
                    <div className="text-6xl mb-4">🚀</div>
                    <div className="text-h4 text-success-600 mb-2">docs-it</div>
                    <div className="text-2xl font-bold text-success-700">94% Efficient</div>
                    <p className="text-sm text-secondary mt-2">Fully automated, professional results</p>
                  </div>
                </>
              )}

              {selectedComparison === 'cost' && (
                <>
                  <div className="text-center p-6 bg-error-50 rounded-lg">
                    <div className="text-h4 text-error-600 mb-2">Enterprise Tools</div>
                    <div className="text-3xl font-bold text-error-700 mb-2">$45/month</div>
                    <div className="text-sm text-error-600">Per user, complex setup</div>
                  </div>
                  <div className="text-center p-6 bg-warning-50 rounded-lg">
                    <div className="text-h4 text-warning-600 mb-2">DIY Solutions</div>
                    <div className="text-3xl font-bold text-warning-700 mb-2">$0</div>
                    <div className="text-sm text-warning-600">But costs 110 min per doc</div>
                  </div>
                  <div className="text-center p-6 bg-success-50 rounded-lg">
                    <div className="text-h4 text-success-600 mb-2">docs-it</div>
                    <div className="text-3xl font-bold text-success-700 mb-2">$9/month</div>
                    <div className="text-sm text-success-600">Professional results in 7 minutes</div>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>

          {/* Call to Action */}
          <motion.div
            variants={hierarchyRevealVariants}
            className="text-center bg-primary-50 rounded-2xl p-12"
          >
            <h3 className="text-h2 text-primary mb-4">
              Ready to End Documentation Pain?
            </h3>
            <p className="text-body-large text-secondary mb-8 max-w-2xl mx-auto">
              Join thousands of professionals who've already made the switch to automated documentation.
              See the difference in under 5 minutes.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button size="lg" className="inline-flex items-center gap-2">
                <span>🚀</span>
                Start Your Free Trial
              </Button>
              <Button variant="outline" size="lg" className="inline-flex items-center gap-2">
                <span>📊</span>
                View Pricing
              </Button>
            </div>

            <div className="mt-6 text-sm text-secondary">
              No credit card required • 14-day free trial • Cancel anytime
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default ProblemSolution;