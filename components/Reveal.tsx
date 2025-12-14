import React, { useEffect, useRef, useState } from 'react';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number; // ms
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
  duration?: number; // ms
}

const Reveal: React.FC<RevealProps> = ({ 
  children, 
  className = '', 
  delay = 0, 
  direction = 'up',
  duration = 700
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect(); // Trigger once
        }
      },
      { 
        threshold: 0.1, // Trigger when 10% visible
        rootMargin: '0px 0px -50px 0px' // Slightly offset triggers
      } 
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      if (ref.current) observer.unobserve(ref.current);
    };
  }, []);

  const getTransformClass = () => {
    if (!isVisible) {
      switch (direction) {
        case 'up': return 'translate-y-10 opacity-0';
        case 'down': return '-translate-y-10 opacity-0';
        case 'left': return 'translate-x-10 opacity-0';
        case 'right': return '-translate-x-10 opacity-0';
        case 'none': return 'opacity-0 scale-95';
        default: return 'translate-y-10 opacity-0';
      }
    }
    return 'translate-x-0 translate-y-0 opacity-100 scale-100';
  };

  return (
    <div
      ref={ref}
      className={`transition-all ease-out ${getTransformClass()} ${className}`}
      style={{ 
        transitionDuration: `${duration}ms`,
        transitionDelay: `${delay}ms` 
      }}
    >
      {children}
    </div>
  );
};

export default Reveal;
