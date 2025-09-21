import React from 'react';
import { motion } from 'framer-motion';
import { Button } from './Button';
import { controlsVariants } from '../../animations/demo';

export interface DemoControlsProps {
  isPlaying: boolean;
  currentStep: number;
  totalSteps: number;
  progress: number;
  onPlay: () => void;
  onPause: () => void;
  onNext: () => void;
  onPrevious: () => void;
  onSeek: (step: number) => void;
  onSpeedChange: (speed: number) => void;
  speed: number;
  className?: string;
}

const DemoControls: React.FC<DemoControlsProps> = ({
  isPlaying,
  currentStep,
  totalSteps,
  progress,
  onPlay,
  onPause,
  onNext,
  onPrevious,
  onSeek,
  onSpeedChange,
  speed,
  className = '',
}) => {
  const handleProgressClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const progressWidth = rect.width;
    const clickProgress = (clickX / progressWidth) * 100;
    const targetStep = Math.round((clickProgress / 100) * (totalSteps - 1));
    onSeek(Math.max(0, Math.min(totalSteps - 1, targetStep)));
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    switch (event.key) {
      case ' ':
      case 'k':
        event.preventDefault();
        isPlaying ? onPause() : onPlay();
        break;
      case 'ArrowRight':
      case 'l':
        event.preventDefault();
        onNext();
        break;
      case 'ArrowLeft':
      case 'j':
        event.preventDefault();
        onPrevious();
        break;
      case '1':
        onSpeedChange(0.5);
        break;
      case '2':
        onSpeedChange(1);
        break;
      case '3':
        onSpeedChange(1.5);
        break;
      case '4':
        onSpeedChange(2);
        break;
    }
  };

  return (
    <motion.div
      className={`bg-white rounded-lg shadow-lg border border-neutral-200 p-4 ${className}`}
      variants={controlsVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="group"
      aria-label="Demo playback controls"
    >
      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-sm text-secondary mb-2">
          <span>Step {currentStep + 1} of {totalSteps}</span>
          <span>{Math.round(progress)}%</span>
        </div>

        <div
          className="w-full h-2 bg-neutral-200 rounded-full cursor-pointer relative"
          onClick={handleProgressClick}
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Demo progress: ${Math.round(progress)}%`}
        >
          <motion.div
            className="h-full bg-primary-500 rounded-full relative"
            style={{ width: `${progress}%` }}
            layout
          >
            <div className="absolute right-0 top-1/2 transform translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-primary-500 rounded-full border-2 border-white shadow-md" />
          </motion.div>
        </div>

        {/* Step indicators */}
        <div className="flex justify-between mt-2">
          {Array.from({ length: totalSteps }, (_, index) => (
            <button
              key={index}
              className={`w-2 h-2 rounded-full transition-colors duration-200 ${
                index <= currentStep ? 'bg-primary-500' : 'bg-neutral-300'
              }`}
              onClick={() => onSeek(index)}
              aria-label={`Go to step ${index + 1}`}
            />
          ))}
        </div>
      </div>

      {/* Control Buttons */}
      <div className="flex items-center justify-center gap-2 mb-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={onPrevious}
          disabled={currentStep === 0}
          aria-label="Previous step"
          className="p-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Button>

        <Button
          variant="primary"
          size="sm"
          onClick={isPlaying ? onPause : onPlay}
          aria-label={isPlaying ? 'Pause demo' : 'Play demo'}
          className="p-3"
        >
          {isPlaying ? (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6" />
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={onNext}
          disabled={currentStep === totalSteps - 1}
          aria-label="Next step"
          className="p-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Button>
      </div>

      {/* Speed Control */}
      <div className="flex items-center justify-center gap-2">
        <span className="text-sm text-secondary">Speed:</span>
        {[0.5, 1, 1.5, 2].map((speedOption) => (
          <button
            key={speedOption}
            className={`px-2 py-1 text-xs rounded transition-colors duration-200 ${
              speed === speedOption
                ? 'bg-primary-500 text-white'
                : 'bg-neutral-100 text-secondary hover:bg-neutral-200'
            }`}
            onClick={() => onSpeedChange(speedOption)}
            aria-label={`Set speed to ${speedOption}x`}
          >
            {speedOption}x
          </button>
        ))}
      </div>

      {/* Keyboard shortcuts hint */}
      <div className="mt-3 pt-3 border-t border-neutral-200">
        <details className="text-xs text-secondary">
          <summary className="cursor-pointer hover:text-primary">Keyboard shortcuts</summary>
          <div className="mt-2 space-y-1">
            <div><kbd className="bg-neutral-100 px-1 rounded">Space</kbd> Play/Pause</div>
            <div><kbd className="bg-neutral-100 px-1 rounded">←</kbd> Previous step</div>
            <div><kbd className="bg-neutral-100 px-1 rounded">→</kbd> Next step</div>
            <div><kbd className="bg-neutral-100 px-1 rounded">1-4</kbd> Speed control</div>
          </div>
        </details>
      </div>
    </motion.div>
  );
};

export default DemoControls;