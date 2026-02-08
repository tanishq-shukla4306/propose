import { useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { Heart } from 'lucide-react';

interface HeartExplosionProps {
  isActive: boolean;
  onComplete?: () => void;
}

interface ExplosionHeart {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
  color: string;
}

const colors = ['#ff69b4', '#ff1493', '#ffb6c1', '#ff85c1', '#ff5e99', '#ff99cc', '#ff0066'];

// Heart Explosion Component
export function HeartExplosion({ isActive, onComplete }: HeartExplosionProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const heartsRef = useRef<ExplosionHeart[]>([]);
  const animationRef = useRef<number | null>(null);
  const hasTriggeredRef = useRef(false);
  
  const createExplosion = useCallback(() => {
    const hearts: ExplosionHeart[] = [];
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;
    
    for (let i = 0; i < 60; i++) {
      const angle = (Math.PI * 2 * i) / 60 + Math.random() * 0.5;
      const velocity = 5 + Math.random() * 15;
      
      hearts.push({
        id: i,
        x: centerX,
        y: centerY,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity,
        size: 20 + Math.random() * 30,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 20,
        opacity: 1,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }
    
    heartsRef.current = hearts;
  }, []);
  
  const updateHearts = useCallback(() => {
    const hearts = heartsRef.current;
    let activeCount = 0;
    
    hearts.forEach((heart) => {
      if (heart.opacity > 0) {
        // Update position
        heart.x += heart.vx;
        heart.y += heart.vy;
        
        // Add gravity
        heart.vy += 0.3;
        
        // Add air resistance
        heart.vx *= 0.98;
        heart.vy *= 0.98;
        
        // Update rotation
        heart.rotation += heart.rotationSpeed;
        
        // Fade out
        heart.opacity -= 0.008;
        
        activeCount++;
      }
    });
    
    // Update DOM elements
    if (containerRef.current) {
      const heartElements = containerRef.current.children;
      hearts.forEach((heart, index) => {
        const el = heartElements[index] as HTMLElement;
        if (el) {
          el.style.transform = `translate(${heart.x}px, ${heart.y}px) rotate(${heart.rotation}deg)`;
          el.style.opacity = Math.max(0, heart.opacity).toString();
        }
      });
    }
    
    if (activeCount > 0) {
      animationRef.current = requestAnimationFrame(updateHearts);
    } else {
      onComplete?.();
    }
  }, [onComplete]);
  
  useEffect(() => {
    if (isActive && !hasTriggeredRef.current) {
      hasTriggeredRef.current = true;
      createExplosion();
      animationRef.current = requestAnimationFrame(updateHearts);
    }
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isActive, createExplosion, updateHearts]);
  
  if (!isActive) return null;
  
  return (
    <div
      ref={containerRef}
      className="fixed inset-0 pointer-events-none overflow-hidden z-50"
    >
      {heartsRef.current.map((heart) => (
        <div
          key={heart.id}
          className="absolute will-change-transform"
          style={{
            width: heart.size,
            height: heart.size,
            left: -heart.size / 2,
            top: -heart.size / 2,
            filter: `drop-shadow(0 0 10px ${heart.color})`,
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

// Confetti Celebration Function
export function triggerConfetti(options?: {
  particleCount?: number;
  spread?: number;
  origin?: { x: number; y: number };
  colors?: string[];
}) {
  const {
    particleCount = 150,
    spread = 70,
    origin = { x: 0.5, y: 0.6 },
    colors = ['#ff69b4', '#ff1493', '#ffb6c1', '#ff85c1', '#ff5e99', '#ff99cc', '#ff0066', '#ffffff'],
  } = options || {};
  
  // First burst
  confetti({
    particleCount: particleCount / 2,
    spread,
    origin,
    colors,
    disableForReducedMotion: true,
    gravity: 0.8,
    scalar: 1.2,
    drift: 0,
    ticks: 200,
  });
  
  // Second burst from sides
  setTimeout(() => {
    confetti({
      particleCount: particleCount / 4,
      spread: 100,
      origin: { x: 0.2, y: 0.6 },
      colors,
      disableForReducedMotion: true,
    });
    confetti({
      particleCount: particleCount / 4,
      spread: 100,
      origin: { x: 0.8, y: 0.6 },
      colors,
      disableForReducedMotion: true,
    });
  }, 200);
  
  // Third burst from bottom
  setTimeout(() => {
    confetti({
      particleCount: particleCount / 3,
      spread: 120,
      origin: { x: 0.5, y: 0.8 },
      colors,
      disableForReducedMotion: true,
      gravity: 0.6,
      startVelocity: 45,
    });
  }, 400);
}

// Giant Pulsing Heart for special messages
interface GiantHeartProps {
  isVisible: boolean;
}

export function GiantHeart({ isVisible }: GiantHeartProps) {
  if (!isVisible) return null;
  
  return (
    <div className="fixed inset-0 flex items-center justify-center pointer-events-none z-40">
      <div className="relative">
        {/* Outer glow rings */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-64 h-64 rounded-full bg-hot-pink/20 animate-ping" />
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-48 h-48 rounded-full bg-hot-pink/30 animate-pulse" />
        </div>
        
        {/* Main heart */}
        <div className="relative animate-heartbeat">
          <Heart
            size={200}
            fill="#ff1493"
            color="#ff69b4"
            strokeWidth={1}
            className="drop-shadow-[0_0_50px_rgba(255,105,180,0.9)]"
          />
        </div>
      </div>
    </div>
  );
}

// Button trail hearts
export function createButtonTrail(_container: HTMLElement, x: number, y: number) {
  const trailCount = 8;
  
  for (let i = 0; i < trailCount; i++) {
    setTimeout(() => {
      const heart = document.createElement('div');
      const size = 15 + Math.random() * 15;
      const offsetX = (Math.random() - 0.5) * 40;
      const offsetY = (Math.random() - 0.5) * 40;
      
      heart.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="#ff69b4" stroke="#ff69b4" stroke-width="0.5"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
      heart.style.cssText = `
        position: fixed;
        left: ${x + offsetX}px;
        top: ${y + offsetY}px;
        pointer-events: none;
        z-index: 100;
        opacity: 1;
        transform: translate(-50%, -50%) scale(1);
        transition: all 0.6s ease-out;
      `;
      
      document.body.appendChild(heart);
      
      // Animate out
      requestAnimationFrame(() => {
        heart.style.opacity = '0';
        heart.style.transform = `translate(-50%, -50%) scale(0.3) translateY(-30px)`;
      });
      
      // Remove
      setTimeout(() => {
        heart.remove();
      }, 600);
    }, i * 30);
  }
}
