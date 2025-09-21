import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { statisticVariants } from '../../animations/social-proof';
import { useInView } from '../../hooks/useInView';

interface StatisticProps {
  value: number;
  label: string;
  suffix?: string;
  prefix?: string;
  duration?: number;
  index: number;
}

const Statistic: React.FC<StatisticProps> = ({
  value,
  label,
  suffix = '',
  prefix = '',
  duration = 2000,
  index,
}) => {
  const [count, setCount] = useState(0);
  const [ref, isInView] = useInView({ threshold: 0.3 });

  useEffect(() => {
    if (!isInView) return;

    let startTime: number;
    let animationFrame: number;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);

      // Easing function for smooth animation
      const easeOut = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(easeOut * value));

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);

    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, [isInView, value, duration]);

  return (
    <motion.div
      ref={ref}
      custom={index}
      variants={statisticVariants}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      className="text-center"
    >
      <div className="text-3xl md:text-4xl font-bold text-blue-600 mb-2">
        {prefix}{count.toLocaleString()}{suffix}
      </div>
      <div className="text-gray-600 text-sm md:text-base">
        {label}
      </div>
    </motion.div>
  );
};

interface StatisticsProps {
  className?: string;
}

const Statistics: React.FC<StatisticsProps> = ({ className = '' }) => {
  const stats = [
    {
      value: 10000,
      label: 'Documents Created',
      suffix: '+',
    },
    {
      value: 94,
      label: 'Time Savings',
      suffix: '%',
    },
    {
      value: 500,
      label: 'Happy Users',
      suffix: '+',
    },
    {
      value: 99.9,
      label: 'Uptime',
      suffix: '%',
    },
  ];

  return (
    <div className={`grid grid-cols-2 md:grid-cols-4 gap-8 ${className}`}>
      {stats.map((stat, index) => (
        <Statistic
          key={stat.label}
          value={stat.value}
          label={stat.label}
          suffix={stat.suffix}
          index={index}
        />
      ))}
    </div>
  );
};

export default Statistics;