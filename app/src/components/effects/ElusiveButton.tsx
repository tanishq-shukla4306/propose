import { useRef, useCallback, useEffect, useState } from 'react';
import { gsap } from 'gsap';
import { createButtonTrail } from './Celebration';

interface ElusiveButtonProps {
  onAttempt: () => void;
  attemptCount: number;
  isDisabled?: boolean;
}

export default function ElusiveButton({ onAttempt, attemptCount, isDisabled }: ElusiveButtonProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isMoving, setIsMoving] = useState(false);
  const attemptTriggeredRef = useRef(false);
  const lastMoveTime = useRef(0);
  
  const moveButton = useCallback((clientX: number, clientY: number, triggerAttempt: boolean = true) => {
    if (!buttonRef.current || isDisabled) return;
    
    // Throttle moves - but allow more frequent moves for better UX
    const now = Date.now();
    if (now - lastMoveTime.current < 50) return;
    lastMoveTime.current = now;
    
    const button = buttonRef.current;
    const rect = button.getBoundingClientRect();
    const buttonCenterX = rect.left + rect.width / 2;
    const buttonCenterY = rect.top + rect.height / 2;
    
    // Calculate distance from cursor to button center
    const distX = clientX - buttonCenterX;
    const distY = clientY - buttonCenterY;
    const distance = Math.sqrt(distX * distX + distY * distY);
    
    // Move if cursor is within 200px (increased from 150)
    if (distance > 200) return;
    
    // Calculate escape direction (opposite to cursor)
    const escapeAngle = Math.atan2(distY, distX);
    
    // Add some randomness to the escape angle
    const randomAngle = escapeAngle + (Math.random() - 0.5) * 1.2;
    
    // Calculate escape distance (further when closer)
    const escapeDistance = Math.max(120, 250 - distance * 0.5);
    
    // Calculate new position
    let newX = position.x - Math.cos(randomAngle) * escapeDistance;
    let newY = position.y - Math.sin(randomAngle) * escapeDistance;
    
    // Get container bounds
    const container = button.parentElement;
    if (!container) return;
    
    const containerRect = container.getBoundingClientRect();
    const maxX = containerRect.width - rect.width - 10;
    const maxY = containerRect.height - rect.height - 10;
    
    // Constrain to container with padding
    newX = Math.max(10, Math.min(newX, maxX));
    newY = Math.max(10, Math.min(newY, maxY));
    
    // If position hasn't changed much, force a bigger move
    if (Math.abs(newX - position.x) < 40 && Math.abs(newY - position.y) < 40) {
      newX = position.x + (Math.random() - 0.5) * 180;
      newY = position.y + (Math.random() - 0.5) * 180;
      newX = Math.max(10, Math.min(newX, maxX));
      newY = Math.max(10, Math.min(newY, maxY));
    }
    
    // Create trail effect
    createButtonTrail(document.body, buttonCenterX, buttonCenterY);
    
    // Animate button movement with GSAP
    setIsMoving(true);
    attemptTriggeredRef.current = false;
    
    gsap.to(button, {
      x: newX,
      y: newY,
      rotation: (Math.random() - 0.5) * 25,
      duration: 0.4,
      ease: 'power2.out',
      onComplete: () => {
        setIsMoving(false);
        // Reset rotation after movement
        gsap.to(button, {
          rotation: 0,
          duration: 0.25,
          ease: 'power1.out',
        });
      },
    });
    
    setPosition({ x: newX, y: newY });
    
    // Trigger attempt count - ALWAYS trigger on successful move
    if (triggerAttempt) {
      onAttempt();
      attemptTriggeredRef.current = true;
    }
  }, [position, onAttempt, isDisabled]);
  
  // Mouse move handler
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      moveButton(e.clientX, e.clientY, true);
    };
    
    // Touch move handler for mobile
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        moveButton(touch.clientX, touch.clientY, true);
      }
    };
    
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, [moveButton]);
  
  // Handle click (should never actually be clickable)
  const handleClick = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Always trigger attempt on click
    onAttempt();
    
    // Shake animation when clicked
    if (buttonRef.current) {
      gsap.to(buttonRef.current, {
        x: position.x + (Math.random() - 0.5) * 30,
        y: position.y + (Math.random() - 0.5) * 30,
        duration: 0.08,
        yoyo: true,
        repeat: 5,
        ease: 'power1.inOut',
        onComplete: () => {
          gsap.to(buttonRef.current, {
            x: position.x,
            y: position.y,
            duration: 0.15,
          });
        },
      });
    }
  }, [onAttempt, position]);
  
  // Handle mouse enter - immediate move
  const handleMouseEnter = useCallback((e: React.MouseEvent) => {
    moveButton(e.clientX, e.clientY, true);
  }, [moveButton]);
  
  // Handle touch start - immediate move
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length > 0) {
      const touch = e.touches[0];
      moveButton(touch.clientX, touch.clientY, true);
    }
  }, [moveButton]);
  
  // Reset position when attempt count resets
  useEffect(() => {
    if (attemptCount === 0 && buttonRef.current) {
      gsap.to(buttonRef.current, {
        x: 0,
        y: 0,
        rotation: 0,
        duration: 0.5,
        ease: 'power2.out',
      });
      setPosition({ x: 0, y: 0 });
    }
  }, [attemptCount]);
  
  return (
    <div className="relative w-full h-full min-h-[70px]">
      <button
        ref={buttonRef}
        onClick={handleClick}
        onMouseEnter={handleMouseEnter}
        onTouchStart={handleTouchStart}
        disabled={isDisabled}
        className={`
          relative px-8 py-3 rounded-full text-white font-poppins font-semibold text-base
          bg-gradient-to-r from-purple to-deep-purple
          border-2 border-hot-pink/30
          shadow-lg shadow-purple/50
          transition-shadow duration-300
          ${isMoving ? 'cursor-none' : 'cursor-not-allowed'}
          ${isDisabled ? 'opacity-50' : 'hover:shadow-glow-pink'}
          select-none
          will-change-transform
          touch-none
        `}
        style={{
          transform: `translate(${position.x}px, ${position.y}px)`,
        }}
      >
        <span className="flex items-center gap-2">
          Nahi 😏
          {attemptCount > 0 && (
            <span className="text-xs opacity-70 bg-white/20 px-2 py-0.5 rounded-full">
              {attemptCount}
            </span>
          )}
        </span>
      </button>
    </div>
  );
}
