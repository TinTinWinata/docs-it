import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../ui/Button';
import DemoControls from '../ui/DemoControls';
import {
  demoContainerVariants,
  demoStepVariants,
  recordingStepVariants,
  browserVariants,
  screenshotVariants,
  progressVariants,
  comparisonVariants,
  interactiveHoverVariants,
  tooltipVariants,
  pulseVariants,
  successVariants,
} from '../../animations/demo';

interface DemoStep {
  id: number;
  title: string;
  description: string;
  duration: number;
  type: 'recording' | 'processing' | 'output';
}

const demoSteps: DemoStep[] = [
  {
    id: 1,
    title: 'Start Recording',
    description: 'Click the extension button to begin capturing your workflow',
    duration: 2000,
    type: 'recording',
  },
  {
    id: 2,
    title: 'Perform Actions',
    description: 'Navigate and interact with your application normally',
    duration: 3000,
    type: 'recording',
  },
  {
    id: 3,
    title: 'Auto-Capture',
    description: 'Screenshots are automatically taken at each interaction',
    duration: 2500,
    type: 'recording',
  },
  {
    id: 4,
    title: 'Stop Recording',
    description: 'End the recording session when your workflow is complete',
    duration: 1500,
    type: 'recording',
  },
  {
    id: 5,
    title: 'Process Data',
    description: 'AI analyzes your actions and generates documentation',
    duration: 2000,
    type: 'processing',
  },
  {
    id: 6,
    title: 'Generate Documentation',
    description: 'Professional documentation is created instantly',
    duration: 2500,
    type: 'output',
  },
];

export interface ProductDemoProps {
  className?: string;
  autoplay?: boolean;
}

const ProductDemo: React.FC<ProductDemoProps> = ({
  className = '',
  autoplay = false,
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(autoplay);
  const [progress, setProgress] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [showComparison, setShowComparison] = useState(false);
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);

  // Auto-advance demo steps
  useEffect(() => {
    if (!isPlaying) return;

    const currentStepData = demoSteps[currentStep];
    if (!currentStepData) return;

    const stepDuration = currentStepData.duration / speed;
    const timer = setTimeout(() => {
      if (currentStep < demoSteps.length - 1) {
        setCurrentStep(prev => prev + 1);
        setProgress(0);
      } else {
        setIsPlaying(false);
      }
    }, stepDuration);

    return () => clearTimeout(timer);
  }, [currentStep, isPlaying, speed]);

  // Update progress within current step
  useEffect(() => {
    if (!isPlaying) return;

    const currentStepData = demoSteps[currentStep];
    if (!currentStepData) return;

    const stepDuration = currentStepData.duration / speed;
    const interval = setInterval(() => {
      setProgress(prev => {
        const newProgress = prev + (100 / (stepDuration / 50));
        return Math.min(newProgress, 100);
      });
    }, 50);

    return () => clearInterval(interval);
  }, [currentStep, isPlaying, speed]);

  const handlePlay = useCallback(() => {
    setIsPlaying(true);
  }, []);

  const handlePause = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const handleNext = useCallback(() => {
    if (currentStep < demoSteps.length - 1) {
      setCurrentStep(prev => prev + 1);
      setProgress(0);
    }
  }, [currentStep]);

  const handlePrevious = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
      setProgress(0);
    }
  }, [currentStep]);

  const handleSeek = useCallback((step: number) => {
    setCurrentStep(step);
    setProgress(0);
  }, []);

  const handleSpeedChange = useCallback((newSpeed: number) => {
    setSpeed(newSpeed);
  }, []);

  const toggleComparison = () => {
    setShowComparison(prev => !prev);
  };

  const currentStepData = demoSteps[currentStep];

  return (
    <section className={`section-lg ${className}`}>
      <div className="container">
        <motion.div
          variants={demoContainerVariants}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true, amount: 0.3 }}
        >
          {/* Section Header */}
          <motion.div variants={demoStepVariants} className="text-center mb-12">
            <h2 className="text-h1 text-primary mb-4">See docs-it in Action</h2>
            <p className="text-body-large text-secondary max-w-3xl mx-auto mb-8">
              Watch how docs-it transforms your workflow from manual documentation
              to automated, professional results in minutes.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                variant="primary"
                onClick={handlePlay}
                disabled={isPlaying}
                className="inline-flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
                Start Demo
              </Button>
              <Button
                variant="outline"
                onClick={toggleComparison}
                className="inline-flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Before/After
              </Button>
            </div>
          </motion.div>

          {/* Before/After Comparison */}
          <AnimatePresence>
            {showComparison && (
              <motion.div
                variants={demoStepVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="mb-12"
              >
                <div className="grid md:grid-cols-2 gap-8">
                  {/* Manual Process */}
                  <motion.div
                    className="bg-white rounded-lg shadow-lg border border-neutral-200 p-6"
                    variants={comparisonVariants}
                    animate="before"
                  >
                    <h3 className="text-h3 text-error-600 mb-4 flex items-center gap-2">
                      <span>😩</span> Manual Documentation
                    </h3>
                    <div className="space-y-4 text-sm">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 bg-error-500 rounded-full"></div>
                        <span>Take screenshots manually</span>
                        <span className="text-error-600 font-medium">~30 min</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 bg-error-500 rounded-full"></div>
                        <span>Write step descriptions</span>
                        <span className="text-error-600 font-medium">~45 min</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 bg-error-500 rounded-full"></div>
                        <span>Format and organize</span>
                        <span className="text-error-600 font-medium">~20 min</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 bg-error-500 rounded-full"></div>
                        <span>Review and edit</span>
                        <span className="text-error-600 font-medium">~15 min</span>
                      </div>
                      <div className="pt-4 border-t border-error-200">
                        <div className="flex justify-between items-center font-semibold text-error-700">
                          <span>Total Time:</span>
                          <span>~110 minutes</span>
                        </div>
                      </div>
                    </div>
                  </motion.div>

                  {/* Automated Process */}
                  <motion.div
                    className="bg-white rounded-lg shadow-lg border border-success-200 p-6"
                    variants={comparisonVariants}
                    animate="after"
                  >
                    <h3 className="text-h3 text-success-600 mb-4 flex items-center gap-2">
                      <span>🚀</span> With docs-it
                    </h3>
                    <div className="space-y-4 text-sm">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 bg-success-500 rounded-full"></div>
                        <span>Start recording</span>
                        <span className="text-success-600 font-medium">~10 sec</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 bg-success-500 rounded-full"></div>
                        <span>Perform your workflow</span>
                        <span className="text-success-600 font-medium">~5 min</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 bg-success-500 rounded-full"></div>
                        <span>Auto-generate documentation</span>
                        <span className="text-success-600 font-medium">~30 sec</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 bg-success-500 rounded-full"></div>
                        <span>Export and share</span>
                        <span className="text-success-600 font-medium">~1 min</span>
                      </div>
                      <div className="pt-4 border-t border-success-200">
                        <div className="flex justify-between items-center font-semibold text-success-700">
                          <span>Total Time:</span>
                          <span>~7 minutes</span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 p-3 bg-success-50 rounded-lg">
                      <div className="text-success-800 font-semibold text-center">
                        94% Time Savings!
                      </div>
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Main Demo Interface */}
          <motion.div variants={demoStepVariants} className="max-w-5xl mx-auto">
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Demo Viewport */}
              <div className="lg:col-span-2">
                <motion.div
                  className="relative bg-neutral-100 rounded-lg overflow-hidden"
                  variants={browserVariants}
                  animate={`step${Math.min(currentStep + 1, 4)}`}
                  style={{ aspectRatio: '16/10' }}
                >
                  {/* Browser Frame */}
                  <div className="bg-white border-b border-neutral-300 p-3 flex items-center gap-2">
                    <div className="flex gap-2">
                      <div className="w-3 h-3 bg-error-400 rounded-full"></div>
                      <div className="w-3 h-3 bg-warning-400 rounded-full"></div>
                      <div className="w-3 h-3 bg-success-400 rounded-full"></div>
                    </div>
                    <div className="flex-1 text-center">
                      <div className="bg-neutral-100 rounded px-3 py-1 text-xs text-secondary inline-block">
                        your-app.com/dashboard
                      </div>
                    </div>
                  </div>

                  {/* Demo Content */}
                  <div className="relative h-full bg-gradient-to-br from-blue-50 to-white p-6">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={currentStep}
                        variants={recordingStepVariants}
                        initial="initial"
                        animate="animate"
                        exit="exit"
                        className="h-full flex flex-col"
                      >
                        {/* Step-specific content */}
                        {currentStep === 0 && (
                          <div className="flex items-center justify-center h-full">
                            <motion.div
                              className="relative"
                              whileHover={{ scale: 1.05 }}
                              onHoverStart={() => setActiveTooltip('extension')}
                              onHoverEnd={() => setActiveTooltip(null)}
                            >
                              <div className="w-16 h-16 bg-primary-500 rounded-lg flex items-center justify-center text-white text-xl font-bold shadow-lg">
                                docs-it
                              </div>
                              <motion.div
                                variants={pulseVariants}
                                animate="animate"
                                className="absolute inset-0 bg-primary-400 rounded-lg -z-10"
                              />
                              <AnimatePresence>
                                {activeTooltip === 'extension' && (
                                  <motion.div
                                    variants={tooltipVariants}
                                    initial="initial"
                                    animate="animate"
                                    exit="exit"
                                    className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-black text-white text-xs px-2 py-1 rounded"
                                  >
                                    Click to start recording
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </motion.div>
                          </div>
                        )}

                        {currentStep === 1 && (
                          <div className="space-y-4">
                            <div className="flex items-center gap-2 text-sm text-success-600">
                              <div className="w-2 h-2 bg-success-500 rounded-full animate-pulse"></div>
                              Recording in progress...
                            </div>
                            <div className="grid grid-cols-3 gap-4">
                              {[1, 2, 3].map((i) => (
                                <motion.div
                                  key={i}
                                  className="bg-white rounded-lg p-3 shadow-sm cursor-pointer"
                                  variants={interactiveHoverVariants}
                                  whileHover="hover"
                                  whileTap="tap"
                                  onHoverStart={() => setActiveTooltip(`card-${i}`)}
                                  onHoverEnd={() => setActiveTooltip(null)}
                                >
                                  <div className="h-16 bg-gradient-to-br from-primary-100 to-primary-200 rounded mb-2"></div>
                                  <div className="h-2 bg-neutral-200 rounded"></div>
                                  <AnimatePresence>
                                    {activeTooltip === `card-${i}` && (
                                      <motion.div
                                        variants={tooltipVariants}
                                        initial="initial"
                                        animate="animate"
                                        exit="exit"
                                        className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-black text-white text-xs px-2 py-1 rounded z-10"
                                      >
                                        Interaction captured
                                      </motion.div>
                                    )}
                                  </AnimatePresence>
                                </motion.div>
                              ))}
                            </div>
                          </div>
                        )}

                        {currentStep === 2 && (
                          <div className="space-y-4">
                            <div className="flex items-center gap-2 text-sm text-primary-600">
                              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                              Screenshots captured automatically
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              {[1, 2, 3, 4].map((i) => (
                                <motion.div
                                  key={i}
                                  variants={screenshotVariants}
                                  initial="initial"
                                  animate="animate"
                                  whileHover="capture"
                                  className="bg-white rounded-lg p-2 shadow-md border border-primary-200"
                                >
                                  <div className="h-12 bg-gradient-to-br from-neutral-100 to-neutral-200 rounded mb-1"></div>
                                  <div className="text-xs text-secondary text-center">Step {i}</div>
                                </motion.div>
                              ))}
                            </div>
                          </div>
                        )}

                        {currentStep >= 3 && (
                          <div className="flex items-center justify-center h-full">
                            <motion.div
                              variants={successVariants}
                              initial="initial"
                              animate="animate"
                              className="text-center"
                            >
                              <div className="w-20 h-20 bg-success-100 rounded-full flex items-center justify-center mb-4 mx-auto">
                                <svg className="w-10 h-10 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                              </div>
                              <h3 className="text-lg font-semibold text-success-800 mb-2">
                                Documentation Generated!
                              </h3>
                              <p className="text-sm text-success-600">
                                Professional documentation ready to share
                              </p>
                            </motion.div>
                          </div>
                        )}
                      </motion.div>
                    </AnimatePresence>

                    {/* Progress indicator for current step */}
                    {isPlaying && (
                      <div className="absolute bottom-4 left-4 right-4">
                        <div className="h-1 bg-white bg-opacity-50 rounded-full overflow-hidden">
                          <motion.div
                            className="h-full bg-primary-500"
                            variants={progressVariants}
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              </div>

              {/* Step Information */}
              <div className="space-y-6">
                <motion.div
                  variants={demoStepVariants}
                  className="bg-white rounded-lg shadow-lg border border-neutral-200 p-6"
                >
                  <h3 className="text-h4 text-primary mb-3">
                    {currentStepData?.title}
                  </h3>
                  <p className="text-body text-secondary mb-4">
                    {currentStepData?.description}
                  </p>

                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="w-2 h-2 bg-primary-500 rounded-full"></span>
                      <span className="text-secondary">Type:</span>
                      <span className="font-medium capitalize text-primary">
                        {currentStepData?.type}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="w-2 h-2 bg-success-500 rounded-full"></span>
                      <span className="text-secondary">Duration:</span>
                      <span className="font-medium text-primary">
                        {((currentStepData?.duration || 0) / 1000).toFixed(1)}s
                      </span>
                    </div>
                  </div>
                </motion.div>

                {/* Demo Controls */}
                <DemoControls
                  isPlaying={isPlaying}
                  currentStep={currentStep}
                  totalSteps={demoSteps.length}
                  progress={progress}
                  onPlay={handlePlay}
                  onPause={handlePause}
                  onNext={handleNext}
                  onPrevious={handlePrevious}
                  onSeek={handleSeek}
                  onSpeedChange={handleSpeedChange}
                  speed={speed}
                />
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default ProductDemo;