import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wind } from 'lucide-react';
import { MELODY_TIMING, getMelodyStartTimeMs, playCandleBlowSound } from '../utils/audioSynthesizer';
import RealisticCandleCanvas from './RealisticCandleCanvas';

// Mặt nạ chuyển mờ hình bầu dục mềm mại giúp bánh kem hòa tự nhiên vào không gian phòng tối (xóa hoàn toàn viền ô vuông cứng)
const SOFT_CAKE_MASK =
  'radial-gradient(ellipse 48% 49% at 50% 53%, rgba(0,0,0,1) 58%, rgba(0,0,0,0.92) 72%, rgba(0,0,0,0.45) 85%, rgba(0,0,0,0) 99%)';

export default function CakeSpotlight({ isActive, onCandleBlown, isMuted }) {
  // Phase: 'viewing' -> 'counting' -> 'blown' -> 'waiting'
  const [phase, setPhase] = useState('viewing');
  const [countdown, setCountdown] = useState(3);
  const onCandleBlownRef = useRef(onCandleBlown);
  const isMutedRef = useRef(isMuted);

  useEffect(() => {
    onCandleBlownRef.current = onCandleBlown;
  }, [onCandleBlown]);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    if (!isActive) {
      setPhase('viewing');
      setCountdown(3);
      return;
    }

    const timers = [];
    const melodyStart = getMelodyStartTimeMs();
    // Tính thời gian đã trôi qua từ lúc nhạc Happy Birthday bắt đầu vang lên (mặc định 1500ms nếu tắt âm)
    const elapsedMs = melodyStart ? Math.max(0, performance.now() - melodyStart) : 1500;
    // Chờ đúng đến thời điểm bắt đầu câu kết "Happy birthday to you" (~10.01s kể từ đầu bài)
    const delayToFinalPhraseMs = Math.max(0, MELODY_TIMING.finalPhraseStartMs - elapsedMs);
    const stepMs = MELODY_TIMING.countdownStepMs; // ~1304ms mỗi số (chậm thêm ~0.5s tổng cho nhịp 3-2-1 thật trọn vẹn)

    // 1. Khi giai điệu bước vào câu kết "Happy birthday to you" -> Bắt đầu đếm 3
    timers.push(setTimeout(() => {
      setPhase('counting');
      setCountdown(3);
    }, delayToFinalPhraseMs));

    // 2. Nhịp đếm 2
    timers.push(setTimeout(() => {
      setCountdown(2);
    }, delayToFinalPhraseMs + stepMs));

    // 3. Nhịp đếm 1
    timers.push(setTimeout(() => {
      setCountdown(1);
    }, delayToFinalPhraseMs + stepMs * 2));

    // 4. Kết thúc 3-2-1 -> Thổi tắt 11 ngọn nến thật, tàn đỏ sáng nhẹ & làn khói lụa bay lên từ từng tim nến
    timers.push(setTimeout(() => {
      setCountdown(0);
      setPhase('blown');
      if (!isMutedRef.current) {
        playCandleBlowSound();
      }
    }, delayToFinalPhraseMs + MELODY_TIMING.countdownTotalMs));

    // 5. Giữ màn hình lãng mạn 5.2 giây để thưởng thức trọn vẹn làn khói nến uốn lượn trước khi mở hộp thoại ước
    timers.push(setTimeout(() => {
      setPhase('waiting');
      onCandleBlownRef.current();
    }, delayToFinalPhraseMs + MELODY_TIMING.countdownTotalMs + 5200));

    return () => {
      timers.forEach(clearTimeout);
    };
  }, [isActive]);

  if (!isActive) return null;

  const isExtinguished = phase === 'blown' || phase === 'waiting';

  return (
    <div className="fixed inset-0 z-40 flex flex-col items-center justify-center pointer-events-none select-none overflow-hidden">
      {/* Nền tối ánh nến ấm hòa đồng bộ hoàn hảo với viền mờ của bánh kem */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 1.5 }}
        className="absolute inset-0 backdrop-blur-lg"
        style={{
          background:
            'radial-gradient(circle at 50% 54%, rgba(28, 16, 11, 0.82) 0%, rgba(12, 8, 8, 0.93) 52%, rgba(7, 5, 8, 0.97) 100%)'
        }}
      />

      {/* TẬP TRUNG TRUNG TÂM - BÁNH KEM HÒA TAN TỰ NHIÊN KHÔNG CÒN VIỀN Ô VUÔNG */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex flex-col items-center justify-center w-full max-w-xl px-4"
      >
        {/* THÔNG BÁO ĐẾM NGƯỢC & THỔI NẾN */}
        <div className="h-16 sm:h-20 flex items-center justify-center -mb-2 relative z-30">
          <AnimatePresence mode="wait">
            {phase === 'counting' && (
              <motion.div
                key={countdown}
                initial={{ scale: 0.45, opacity: 0 }}
                animate={{ scale: 1.28, opacity: 1, transition: { duration: 0.45, ease: 'easeOut' } }}
                exit={{ scale: 1.65, opacity: 0, transition: { duration: 0.26, ease: 'easeIn' } }}
                className="flex flex-col items-center"
              >
                <span className="font-editorial text-5xl sm:text-7xl font-bold text-amber-300 tracking-tight drop-shadow-[0_0_35px_rgba(251,191,36,0.95)]">
                  {countdown}
                </span>
              </motion.div>
            )}

            {isExtinguished && (
              <motion.div
                key="blown"
                initial={{ opacity: 0, scale: 0.85, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 1 }}
                className="flex items-center gap-2 sm:gap-2.5 px-5 sm:px-6 py-2 sm:py-2.5 rounded-full bg-[#18100d]/85 border border-amber-300/35 text-amber-100 text-xs sm:text-base font-medium shadow-[0_0_30px_rgba(251,191,36,0.22)] backdrop-blur-md"
              >
                <Wind className="w-4 h-4 text-amber-300 animate-pulse shrink-0" />
                <span className="font-letter italic">Nến đã được thổi tắt...</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* BÁNH KEM 8K TỰ CO GIÃN ĐẸP TRÊN MỌI MÀN HÌNH (ĐIỆN THOẠI DỌC/NGANG, LAPTOP, DESKTOP) */}
        <div className="relative w-[min(88vw,64dvh,500px)] aspect-square flex items-center justify-center">
          {/* Hào quang ánh nến ấm tỏa dịu phía sau chiếc bánh (tắt dịu tự nhiên khi thổi nến) */}
          <div
            className={`absolute -inset-6 rounded-full transition-all duration-1000 pointer-events-none ${
              isExtinguished ? 'opacity-15 scale-90' : 'opacity-95 scale-105 animate-pulse'
            }`}
            style={{
              background:
                'radial-gradient(circle, rgba(251, 191, 36, 0.34) 0%, rgba(234, 138, 46, 0.12) 48%, transparent 72%)',
              filter: 'blur(50px)'
            }}
          />

          {/* Lớp ảnh bánh kem được làm mềm biên tự nhiên bằng mặt nạ bầu dục — hoàn toàn không còn cạnh ô vuông */}
          <div
            className="relative w-full h-full"
            style={{
              WebkitMaskImage: SOFT_CAKE_MASK,
              maskImage: SOFT_CAKE_MASK
            }}
          >
            {/* Bản nến đã tắt hoàn toàn (có 11 đầu bấc nến thật & ánh sáng dịu xuống tự nhiên) */}
            <img
              src="./birthday-cake-unlit.jpg?v=2"
              alt="Birthday Cake Extinguished"
              className="absolute inset-0 w-full h-full object-cover"
            />

            {/* Bản 11 ngọn nến đang cháy (tắt mượt trong 300ms khi thổi) */}
            <img
              src="./birthday-cake.jpg"
              alt="Birthday Cake Lit"
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ease-out ${
                isExtinguished ? 'opacity-0' : 'opacity-100'
              }`}
            />
          </div>

          {/* Canvas 60fps đặt cùng kích thước 1:1 (không bị mask cắt khói) -> 11 sợi khói bay tự do lên khoảng tối phía trên */}
          <RealisticCandleCanvas phase={phase} />
        </div>
      </motion.div>
    </div>
  );
}
