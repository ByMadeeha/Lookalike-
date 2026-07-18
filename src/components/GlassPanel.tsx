import React from 'react';
import { motion } from 'motion/react';

interface GlassPanelProps {
  children: React.ReactNode;
  className?: string;
  animate?: boolean;
  delay?: number;
  onClick?: () => void;
  id?: string;
  key?: React.Key;
}

export default function GlassPanel({
  children,
  className = '',
  animate = true,
  delay = 0,
  onClick,
  id
}: GlassPanelProps) {
  const content = (
    <div
      id={id}
      onClick={onClick}
      className={`metallic-glass rounded-2xl relative overflow-hidden transition-all duration-300 ${
        onClick ? 'cursor-pointer hover:border-white/20 hover:shadow-white/5 hover:translate-y-[-2px]' : ''
      } ${className}`}
    >
      {/* Dynamic ambient glare gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-tr from-white/[0.01] via-transparent to-white/[0.04] pointer-events-none" />
      
      {/* Fine top border highlight for metallic shine */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent pointer-events-none" />
      
      {children}
    </div>
  );

  if (!animate) return content;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay }}
    >
      {content}
    </motion.div>
  );
}
