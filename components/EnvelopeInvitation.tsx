import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

interface EnvelopeInvitationProps {
  isOpen: boolean;
  onOpen: () => void;
  onOpenComplete: () => void;
}

const EnvelopeInvitation: React.FC<EnvelopeInvitationProps> = ({ isOpen, onOpen, onOpenComplete }) => {
  const [status, setStatus] = useState<'closed' | 'pressing' | 'opening' | 'open'>(isOpen ? 'open' : 'closed');

  // Created in the browser only: the page is also rendered at build time.
  const crackSound = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'none'; // only requested when the seal is pressed
    audio.src = "https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3";
    audio.onerror = () => {}; // Silently handle load errors
    audio.volume = 0.2;
    crackSound.current = audio;
  }, []);

  useEffect(() => {
    if (isOpen && status === 'closed') {
      handleOpenSequence();
    } else if (!isOpen && status === 'open') {
      handleCloseSequence();
    }
  }, [isOpen]);

  const handleOpenSequence = () => {
    setStatus('pressing');
    try {
      const playPromise = crackSound.current?.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {}); // Ignore interaction errors
      }
    } catch (e) {}

    setTimeout(() => {
      setStatus('opening');
      
      setTimeout(() => {
        setStatus('open');
        onOpenComplete();
      }, 800);
    }, 200);
  };

  const handleCloseSequence = () => {
    setStatus('opening');
    setTimeout(() => {
      setStatus('closed');
    }, 1200);
  };

  const handleSealClick = () => {
    if (status === 'closed') {
      onOpen();
    }
  };

  return (
    <motion.div
      initial={false}
      animate={{
        opacity: status === 'open' ? 0 : 1,
        pointerEvents: status === 'open' ? 'none' : 'auto'
      }}
      transition={{ duration: 1, delay: status === 'open' ? 0.3 : 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#f8f5f0] overflow-hidden"
    >
      <div className="absolute inset-0 bg-radial-vignette pointer-events-none" />
      
      {/* Centered Container for Wax Seal */}
      <motion.div 
        className="envelope-enter relative flex flex-col items-center justify-center gap-6"
      >
        {/* Wax Seal */}
        <motion.div
          className="relative z-40 cursor-pointer"
          onClick={handleSealClick}
          initial={false}
          whileHover={status === 'closed' ? { scale: 1.05 } : {}}
          whileTap={status === 'closed' ? { scale: 0.95 } : {}}
          animate={
            status === 'pressing' ? { scale: 0.98 } :
            status === 'opening' || status === 'open' ? { 
              y: -60,
              opacity: 0,
              scale: 1.1,
              rotate: 5,
            } : { 
              scale: 1,
              y: 0,
              opacity: 1,
              rotate: 0,
            }
          }
          transition={{ 
            duration: status === 'pressing' ? 0.2 : 0.8,
            ease: "easeInOut"
          }}
        >
          <img 
            src="/img/seal-1200.webp"
            srcSet="/img/seal-480.webp 480w, /img/seal-800.webp 800w, /img/seal-1200.webp 1200w, /img/seal-1800.webp 1800w"
            sizes="min(100vw, 80vh)"
            style={{ width: 'min(100vw, 80vh, 2560px)', aspectRatio: '1' }}
            fetchPriority="high"
            alt="Wax Seal"
            className="w-[24px] scale-50 h-auto object-contain drop-shadow-md"
            referrerPolicy="no-referrer"
          />
        </motion.div>

        {/* Instruction Text */}
        <motion.p
          initial={{ opacity: 0, y: 5 }}
          animate={{ 
            opacity: status === 'closed' ? 0.6 : 0,
            y: status === 'closed' ? 0 : 5
          }}
          transition={{ duration: 1, delay: 0.8 }}
          className="serif text-wedding-gold text-[9px] uppercase tracking-[0.5em] font-medium"
        >
          Click on the seal
        </motion.p>
      </motion.div>
    </motion.div>
  );
};

export default EnvelopeInvitation;
