import { useEffect, useRef, useCallback } from 'react';
import { Heart } from 'lucide-react';

interface HeartData {
  id: number;
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  opacity: number;
  rotation: number;
  rotationSpeed: number;
  color: string;
}

interface FloatingHeartsProps {
  count?: number;
}

const colors = ['#ff69b4', '#ff1493', '#ffb6c1', '#ff85c1', '#ff5e99', '#ff99cc'];

export default function FloatingHearts({ count = 30 }: FloatingHeartsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const heartsRef = useRef<HeartData[]>([]);
  const animationRef = useRef<number | null>(null);
  
  const initHearts = useCallback(() => {
    const hearts: HeartData[] = [];
    for (let i = 0; i < count; i++) {
      hearts.push({
        id: i,
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        size: 15 + Math.random() * 35,
        speedX: (Math.random() - 0.5) * 0.8,
        speedY: -0.3 - Math.random() * 0.7,
        opacity: 0.3 + Math.random() * 0.5,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 2,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }
    heartsRef.current = hearts;
  }, [count]);
  
  const updateHearts = useCallback(() => {
    const hearts = heartsRef.current;
    const width = window.innerWidth;
    const height = window.innerHeight;
    
    hearts.forEach((heart) => {
      // Update position
      heart.x += heart.speedX;
      heart.y += heart.speedY;
      heart.rotation += heart.rotationSpeed;
      
      // Wrap around horizontally
      if (heart.x < -50) heart.x = width + 50;
      if (heart.x > width + 50) heart.x = -50;
      
      // Reset to bottom when reaching top
      if (heart.y < -50) {
        heart.y = height + 50;
        heart.x = Math.random() * width;
      }
    });
    
    // Update DOM elements
    if (containerRef.current) {
      const heartElements = containerRef.current.children;
      hearts.forEach((heart, index) => {
        const el = heartElements[index] as HTMLElement;
        if (el) {
          el.style.transform = `translate(${heart.x}px, ${heart.y}px) rotate(${heart.rotation}deg)`;
        }
      });
    }
    
    animationRef.current = requestAnimationFrame(updateHearts);
  }, []);
  
  useEffect(() => {
    initHearts();
    animationRef.current = requestAnimationFrame(updateHearts);
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [initHearts, updateHearts]);
  
  // Handle resize
  useEffect(() => {
    const handleResize = () => {
      initHearts();
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [initHearts]);
  
  return (
    <div
      ref={containerRef}
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
    >
      {heartsRef.current.map((heart) => (
        <div
          key={heart.id}
          className="absolute will-change-transform"
          style={{
            width: heart.size,
            height: heart.size,
            opacity: heart.opacity,
            filter: `drop-shadow(0 0 8px ${heart.color})`,
          }}
        >
          <Heart
            fill={heart.color}
            color={heart.color}
            size={heart.size}
            strokeWidth={0.5}
          />
        </div>
      ))}
    </div>
  );
}
