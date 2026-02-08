import { useEffect, useRef, useCallback } from 'react';

interface SparkleData {
  id: number;
  x: number;
  y: number;
  size: number;
  opacity: number;
  fadeSpeed: number;
  maxOpacity: number;
}

interface SparklesProps {
  count?: number;
}

export default function Sparkles({ count = 50 }: SparklesProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const sparklesRef = useRef<SparkleData[]>([]);
  const animationRef = useRef<number | null>(null);
  
  const initSparkles = useCallback(() => {
    const sparkles: SparkleData[] = [];
    for (let i = 0; i < count; i++) {
      sparkles.push({
        id: i,
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        size: 2 + Math.random() * 4,
        opacity: Math.random(),
        fadeSpeed: 0.005 + Math.random() * 0.015,
        maxOpacity: 0.4 + Math.random() * 0.6,
      });
    }
    sparklesRef.current = sparkles;
  }, [count]);
  
  const updateSparkles = useCallback(() => {
    const sparkles = sparklesRef.current;
    const width = window.innerWidth;
    const height = window.innerHeight;
    
    sparkles.forEach((sparkle) => {
      // Fade in and out
      sparkle.opacity += sparkle.fadeSpeed;
      
      if (sparkle.opacity >= sparkle.maxOpacity) {
        sparkle.opacity = sparkle.maxOpacity;
        sparkle.fadeSpeed = -Math.abs(sparkle.fadeSpeed);
      } else if (sparkle.opacity <= 0) {
        sparkle.opacity = 0;
        sparkle.fadeSpeed = Math.abs(sparkle.fadeSpeed);
        // Reset position when fading back in
        sparkle.x = Math.random() * width;
        sparkle.y = Math.random() * height;
      }
    });
    
    // Update DOM elements
    if (containerRef.current) {
      const sparkleElements = containerRef.current.children;
      sparkles.forEach((sparkle, index) => {
        const el = sparkleElements[index] as HTMLElement;
        if (el) {
          el.style.left = `${sparkle.x}px`;
          el.style.top = `${sparkle.y}px`;
          el.style.opacity = sparkle.opacity.toString();
          el.style.transform = `scale(${0.5 + sparkle.opacity})`;
        }
      });
    }
    
    animationRef.current = requestAnimationFrame(updateSparkles);
  }, []);
  
  useEffect(() => {
    initSparkles();
    animationRef.current = requestAnimationFrame(updateSparkles);
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [initSparkles, updateSparkles]);
  
  return (
    <div
      ref={containerRef}
      className="fixed inset-0 pointer-events-none overflow-hidden z-10"
    >
      {sparklesRef.current.map((sparkle) => (
        <div
          key={sparkle.id}
          className="absolute rounded-full"
          style={{
            width: sparkle.size,
            height: sparkle.size,
            background: 'radial-gradient(circle, #ffffff 0%, rgba(255, 255, 255, 0) 70%)',
            boxShadow: `0 0 ${sparkle.size * 2}px ${sparkle.size}px rgba(255, 255, 255, 0.5)`,
            opacity: sparkle.opacity,
          }}
        />
      ))}
    </div>
  );
}
