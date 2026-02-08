import { useState, useEffect, useCallback, useRef } from 'react';
import { gsap } from 'gsap';
import { Heart, Sparkles, Stars } from 'lucide-react';
import Heart3D from './components/effects/Heart3D';
import FloatingHearts from './components/effects/FloatingHearts';
import SparklesEffect from './components/effects/Sparkles';
import ElusiveButton from './components/effects/ElusiveButton';
import { HeartExplosion, triggerConfetti, GiantHeart } from './components/effects/Celebration';
import './App.css';

function App() {
  const [attemptCount, setAttemptCount] = useState(0);
  const [showSpecialMessage, setShowSpecialMessage] = useState(false);
  const [showYesResponse, setShowYesResponse] = useState(false);
  const [showHeartExplosion, setShowHeartExplosion] = useState(false);
  const [showGiantHeart, setShowGiantHeart] = useState(false);
  const [hasShownMessage, setHasShownMessage] = useState(false);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const buttonsRef = useRef<HTMLDivElement>(null);
  const specialMessageRef = useRef<HTMLDivElement>(null);
  const yesResponseRef = useRef<HTMLDivElement>(null);
  
  // Initial load animation
  useEffect(() => {
    const tl = gsap.timeline();
    
    // Fade in container
    tl.fromTo(
      containerRef.current,
      { opacity: 0, rotateX: 15 },
      { opacity: 1, rotateX: 0, duration: 1.2, ease: 'power3.out' }
    );
    
    // Animate title characters
    if (titleRef.current) {
      const chars = titleRef.current.querySelectorAll('.char');
      tl.fromTo(
        chars,
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, stagger: 0.05, ease: 'back.out(1.7)' },
        '-=0.7'
      );
    }
    
    // Animate subtitle
    tl.fromTo(
      subtitleRef.current,
      { y: 30, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.6, ease: 'power2.out' },
      '-=0.4'
    );
    
    // Animate buttons
    tl.fromTo(
      buttonsRef.current?.children || [],
      { scale: 0, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.6, stagger: 0.1, ease: 'elastic.out(1, 0.5)' },
      '-=0.3'
    );
  }, []);
  
  // Handle No button attempts - FIXED to properly count
  const handleNoAttempt = useCallback(() => {
    setAttemptCount((prev) => {
      const newCount = prev + 1;
      console.log('Attempt count:', newCount); // Debug log
      
      // Show special message after exactly 5 attempts and not shown before
      if (newCount >= 5 && !hasShownMessage && !showYesResponse) {
        setHasShownMessage(true);
        
        setTimeout(() => {
          setShowGiantHeart(true);
          triggerConfetti({ particleCount: 100, origin: { x: 0.5, y: 0.5 } });
          
          setTimeout(() => {
            setShowSpecialMessage(true);
            // Animate special message
            gsap.fromTo(
              specialMessageRef.current,
              { scale: 0.8, opacity: 0 },
              { scale: 1, opacity: 1, duration: 0.8, ease: 'back.out(1.7)' }
            );
          }, 500);
        }, 300);
      }
      
      return newCount;
    });
  }, [hasShownMessage, showYesResponse]);
  
  // Handle Yes button click
  const handleYesClick = useCallback(() => {
    // Trigger confetti
    triggerConfetti({ particleCount: 200 });
    
    // Show heart explosion
    setShowHeartExplosion(true);
    
    // Show yes response after a short delay
    setTimeout(() => {
      setShowYesResponse(true);
      
      // Animate yes response
      gsap.fromTo(
        yesResponseRef.current,
        { scale: 0.5, opacity: 0 },
        { scale: 1, opacity: 1, duration: 1, ease: 'elastic.out(1, 0.5)' }
      );
    }, 800);
  }, []);
  
  // Split title into characters for animation
  const titleText = "Will You Be Mine?";
  const titleChars = titleText.split('').map((char, index) => (
    <span key={index} className="char inline-block">
      {char === ' ' ? '\u00A0' : char}
    </span>
  ));
  
  return (
    <div className="min-h-screen w-full romantic-bg relative overflow-hidden">
      {/* 3D Heart Background - MOVED TO BACK with lower z-index */}
      <div className="absolute inset-0 z-[1] opacity-40 pointer-events-none">
        <Heart3D />
      </div>
      
      {/* Background Effects */}
      <FloatingHearts count={30} />
      <SparklesEffect count={40} />
      
      {/* Giant Heart for special moments */}
      <GiantHeart isVisible={showGiantHeart && !showYesResponse} />
      
      {/* Heart Explosion */}
      <HeartExplosion
        isActive={showHeartExplosion}
        onComplete={() => setShowHeartExplosion(false)}
      />
      
      {/* Main Content */}
      <div
        ref={containerRef}
        className="relative z-10 min-h-screen flex items-center justify-center px-4 py-8"
        style={{ perspective: '1000px' }}
      >
        <div className="glassmorphism-strong rounded-3xl p-6 md:p-10 max-w-2xl w-full mx-auto floating relative">
          {/* Decorative elements */}
          <div className="absolute -top-6 -left-6 text-hot-pink animate-pulse-glow z-20">
            <Heart size={40} fill="#ff69b4" />
          </div>
          <div className="absolute -top-4 -right-4 text-light-pink animate-pulse-glow z-20" style={{ animationDelay: '0.5s' }}>
            <Heart size={30} fill="#ffb6c1" />
          </div>
          <div className="absolute -bottom-6 -right-6 text-magenta animate-pulse-glow z-20" style={{ animationDelay: '1s' }}>
            <Heart size={36} fill="#ff1493" />
          </div>
          
          {/* Stars decoration */}
          <div className="absolute top-4 left-1/4 text-yellow-300 animate-sparkle z-20">
            <Stars size={18} />
          </div>
          <div className="absolute bottom-8 right-1/4 text-yellow-300 animate-sparkle z-20" style={{ animationDelay: '0.7s' }}>
            <Sparkles size={16} />
          </div>
          
          {!showYesResponse ? (
            <>
              {/* Header */}
              <div className="text-center mb-6">
                <h1
                  ref={titleRef}
                  className="font-great-vibes text-4xl md:text-6xl lg:text-7xl gradient-text mb-4"
                >
                  {titleChars}
                </h1>
              </div>
              
              {/* Poem Message */}
              <div
                ref={subtitleRef}
                className="mb-6 p-5 rounded-2xl bg-gradient-to-r from-purple/30 to-hot-pink/20 border border-white/10"
              >
                <p className="font-poppins text-white/95 text-base md:text-lg leading-relaxed whitespace-pre-line text-center">
                  {`Kuch kahna tha tumse,
tum sunna chahogi kya..

Zindagi ke chote se safar me,
tum mere sath chalna chahogi kya..

Jaise me dekhta hun apni aankhon se tumhe,
tum bhi apni aankhon se mujhe dekhna chahogi kya...

tum toh mujhe jab kabhi nind aaye toh,
tum apni Gaud me mujhe sulaoge kya..

Waise toh gawaya hai maine,
apni har pyari chiz ko..

Tum Phir bhi, wo pyari chiz banna chahogi kya.. 💌❤️`}
                </p>
              </div>
              
              {/* Special Message after 5 attempts - HINDI MESSAGE */}
              {showSpecialMessage && (
                <div
                  ref={specialMessageRef}
                  className="mb-6 p-5 rounded-2xl bg-gradient-to-r from-hot-pink/40 to-magenta/40 border-2 border-hot-pink/60 shadow-glow"
                >
                  <p className="font-poppins text-white text-center text-base md:text-lg leading-relaxed">
                    <span className="text-hot-pink font-bold text-xl block mb-3">
                      💕 Budhu ji... 💕
                    </span>
                    {`Koi baat nai Budhu ji......aapke mana krne se mai hara thodi n hun baar baar koshish karunga aur tb tk koshish karunga jb tk aap maan nai jati ....aapko mujhse kabhi dur jane hee nai dunga....mai sirf aapka hun aur aap sirf meri h.....YAAD RAKHIYE SIRF MERI😊`}
                  </p>
                  <div className="flex justify-center mt-4">
                    <Heart size={48} fill="#ff1493" className="animate-heartbeat text-hot-pink" />
                  </div>
                </div>
              )}
              
              {/* Buttons */}
              <div
                ref={buttonsRef}
                className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8"
              >
                {/* Yes Button */}
                <button
                  onClick={handleYesClick}
                  className="btn-yes px-10 py-4 rounded-full text-white font-poppins font-bold text-lg shadow-glow hover:shadow-glow-lg transform transition-all duration-300 flex items-center gap-3 group"
                >
                  <Heart
                    size={24}
                    className="group-hover:animate-heartbeat transition-transform"
                    fill="white"
                  />
                  Haan! ❤️
                </button>
                
                {/* No Button - Elusive */}
                <div className="relative w-36 h-16">
                  <ElusiveButton
                    onAttempt={handleNoAttempt}
                    attemptCount={attemptCount}
                    isDisabled={showYesResponse}
                  />
                </div>
              </div>
              
              {/* Attempt counter hint */}
              {attemptCount > 0 && attemptCount < 5 && (
                <p className="text-center mt-4 text-white/60 font-poppins text-sm animate-pulse">
                  Arre nai nai nai! ({attemptCount}/5) 😏
                </p>
              )}
            </>
          ) : (
            /* Yes Response - HINDI MESSAGE */
            <div ref={yesResponseRef} className="text-center py-4">
              <div className="mb-4">
                <Heart
                  size={100}
                  fill="#ff1493"
                  color="#ff69b4"
                  className="mx-auto animate-heartbeat drop-shadow-[0_0_30px_rgba(255,105,180,0.8)]"
                />
              </div>
              
              <h2 className="font-great-vibes text-4xl md:text-5xl gradient-text mb-4">
                I Love You Puchku! 😚💖
              </h2>
              
              <div className="p-5 rounded-2xl bg-gradient-to-r from-hot-pink/30 to-purple/30 border border-hot-pink/40">
                <p className="font-poppins text-white text-base md:text-lg leading-relaxed whitespace-pre-line">
                  {`Mai aapko kabhi bhi iss decision ke liye regret nai krne dunga......har ek promise har ek chiz aapki khwaish aapke sapne sb purri karunga.....aapki khushi se badh kr mere liye kuch nai h .....😚

I will always be yours.....mai kabhi aapko akela nai rehne dunga n kabhi aapko aisa feel krne dunga....

Thank you Budhu mujhe chance dene ke liye❤️😊`}
                </p>
              </div>
              
              <div className="mt-6 flex justify-center gap-3">
                {[...Array(5)].map((_, i) => (
                  <Heart
                    key={i}
                    size={28}
                    fill="#ff69b4"
                    color="#ff69b4"
                    className="animate-pulse"
                    style={{ animationDelay: `${i * 0.2}s` }}
                  />
                ))}
              </div>
              
              <p className="mt-6 font-great-vibes text-2xl text-light-pink">
                Forever Yours 💕
              </p>
            </div>
          )}
        </div>
      </div>
      
      {/* Footer */}
      <footer className="fixed bottom-0 left-0 right-0 z-30 py-3 px-4">
        <div className="glassmorphism rounded-full px-5 py-2 mx-auto w-fit flex items-center gap-2">
          <Heart size={14} fill="#ff69b4" color="#ff69b4" className="animate-pulse" />
          <span className="font-poppins text-white/80 text-xs md:text-sm">
            Made with ❤️ for You
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
