import React from 'react';
import { motion } from 'framer-motion';
import { trustBadgeVariants } from '../../animations/social-proof';
import { useInView } from '../../hooks/useInView';

interface TrustBadgeProps {
  name: string;
  description: string;
  icon: React.ReactNode;
  index: number;
  isInView: boolean;
}

const TrustBadge: React.FC<TrustBadgeProps> = ({
  name,
  description,
  icon,
  index,
  isInView,
}) => {
  return (
    <motion.div
      custom={index}
      variants={trustBadgeVariants}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      className="flex flex-col items-center text-center p-4 rounded-lg hover:bg-gray-50 transition-colors duration-300"
    >
      <div className="w-16 h-16 flex items-center justify-center mb-3">
        {icon}
      </div>
      <h3 className="font-semibold text-gray-900 text-sm mb-1">
        {name}
      </h3>
      <p className="text-gray-600 text-xs leading-relaxed">
        {description}
      </p>
    </motion.div>
  );
};

const TrustBadges: React.FC = () => {
  const [ref, isInView] = useInView({ threshold: 0.1 });

  const badges = [
    {
      name: 'Chrome Web Store',
      description: 'Verified Publisher',
      icon: (
        <svg className="w-12 h-12 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z"/>
        </svg>
      ),
    },
    {
      name: 'SSL Encrypted',
      description: 'Secure Connection',
      icon: (
        <svg className="w-12 h-12 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
          <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/>
        </svg>
      ),
    },
    {
      name: 'GDPR Compliant',
      description: 'Privacy Protected',
      icon: (
        <svg className="w-12 h-12 text-purple-600" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z"/>
        </svg>
      ),
    },
    {
      name: 'AWS Infrastructure',
      description: 'Enterprise Grade',
      icon: (
        <svg className="w-12 h-12 text-orange-600" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12.5 1.5C6.76 1.5 2.1 6.16 2.1 11.9c0 4.14 2.54 7.7 6.14 9.2.44.08.6-.19.6-.42 0-.21-.01-.77-.01-1.51-2.5.46-3.04-.6-3.23-1.15-.11-.28-.58-1.15-1-1.39-.34-.18-.84-.62-.01-.63.77-.01 1.33.71 1.51 1.01.88 1.48 2.29 1.06 2.86.81.09-.64.35-1.06.63-1.31-2.18-.25-4.46-1.09-4.46-4.84 0-1.07.38-1.95 1.01-2.64-.1-.25-.44-1.26.1-2.63 0 0 .82-.26 2.7 1.02.78-.22 1.62-.33 2.46-.33.84 0 1.68.11 2.46.33 1.88-1.28 2.7-1.02 2.7-1.02.54 1.37.2 2.38.1 2.63.63.69 1.01 1.57 1.01 2.64 0 3.76-2.28 4.59-4.46 4.83.35.3.66.89.66 1.79 0 1.29-.01 2.33-.01 2.65 0 .23.16.5.6.42 3.6-1.5 6.14-5.06 6.14-9.2 0-5.74-4.66-10.4-10.4-10.4z"/>
        </svg>
      ),
    },
  ];

  return (
    <div ref={ref} className="grid grid-cols-2 md:grid-cols-4 gap-6 py-8">
      {badges.map((badge, index) => (
        <TrustBadge
          key={badge.name}
          name={badge.name}
          description={badge.description}
          icon={badge.icon}
          index={index}
          isInView={isInView}
        />
      ))}
    </div>
  );
};

export default TrustBadges;