import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart } from 'lucide-react';
import { birthdayConfig } from '../config';
import { playWishGrantedChime } from '../utils/audioSynthesizer';

// Canvas nền bầu trời đêm lung linh: Đèn trời thả nhẹ + Đom đóm vàng + Sao băng khi thả điều ước
function SkyLanternsCanvas({ isReleased }) {
  const canvasRef = useRef(null);
  const releasedRef = useRef(isReleased);
  const releaseTimeRef = useRef(null);

  useEffect(() => {
    releasedRef.current = isReleased;
    if (isReleased && releaseTimeRef.current === null) {
      releaseTimeRef.current = performance.now();
    } else if (!isReleased) {
      releaseTimeRef.current = null;
    }
  }, [isReleased]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = null;
    let lastTime = performance.now();
    const startTime = lastTime;

    const resize = () => {
      const W = window.innerWidth;
      const H = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const W0 = window.innerWidth;
    const H0 = window.innerHeight;

    // 1. Các vì sao nhỏ lấp lánh trên bầu trời đêm ấm áp
    const stars = Array.from({ length: 65 }, () => ({
      x: Math.random() * W0,
      y: Math.random() * H0 * 0.72,
      r: 0.6 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
      speed: 1.1 + Math.random() * 2.2
    }));

    // 2. Các đốm đom đóm / bụi sao vàng bay lững lờ đầy ấm áp
    const fireflies = Array.from({ length: 34 }, () => ({
      x: Math.random() * W0,
      y: Math.random() * H0,
      vx: (Math.random() - 0.5) * 14,
      vy: -(6 + Math.random() * 14),
      r: 1.3 + Math.random() * 2.4,
      phase: Math.random() * Math.PI * 2
    }));

    // 3. Các chiếc đèn trời vàng ấm bay chậm theo chiều sâu (bokeh xa & rõ gần)
    const createLantern = (randomY = false, burst = false) => {
      const depth = 0.35 + Math.random() * 0.85; // 0.35 = xa nhỏ, 1.2 = gần sáng rõ
      return {
        x: Math.random() * window.innerWidth,
        y: randomY ? Math.random() * window.innerHeight : window.innerHeight + 30 + Math.random() * 160,
        depth,
        vy: -(16 + depth * 22) * (burst ? 1.55 : 1),
        swayAmp: 10 + Math.random() * 16,
        swayFreq: 0.4 + Math.random() * 0.6,
        phase: Math.random() * Math.PI * 2,
        tilt: (Math.random() - 0.5) * 0.08
      };
    };

    const lanterns = Array.from({ length: 18 }, () => createLantern(true, false));
    let burstSpawned = false;

    // 4. Sao băng lướt ngang khi điều ước được gửi lên trời
    let shootingStar = null;

    const drawLantern = (l, t) => {
      const s = 14 * l.depth; // nửa chiều rộng
      const h = 21 * l.depth; // chiều cao
      const flicker = 0.88 + Math.sin(t * 6.5 + l.phase * 3) * 0.12;
      const alpha = Math.min(0.92, (0.3 + l.depth * 0.55));

      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.rotate(l.tilt + Math.sin(t * l.swayFreq + l.phase) * 0.05);

      // Hào quang vàng cam tỏa ấm quanh chiếc đèn trời
      const halo = ctx.createRadialGradient(0, 0, s * 0.2, 0, 0, s * 3.4);
      halo.addColorStop(0, `rgba(255, 198, 92, ${(0.34 * alpha * flicker).toFixed(3)})`);
      halo.addColorStop(0.45, `rgba(245, 130, 52, ${(0.12 * alpha * flicker).toFixed(3)})`);
      halo.addColorStop(1, 'rgba(245, 120, 40, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, s * 3.4, 0, Math.PI * 2);
      ctx.fill();

      // Thân đèn lồng giấy lụa phát sáng từ bên trong
      const bodyGrad = ctx.createRadialGradient(0, h * 0.2, s * 0.1, 0, 0, h * 0.95);
      bodyGrad.addColorStop(0, `rgba(255, 248, 214, ${(0.98 * alpha).toFixed(3)})`);
      bodyGrad.addColorStop(0.45, `rgba(255, 190, 78, ${(0.92 * alpha).toFixed(3)})`);
      bodyGrad.addColorStop(0.85, `rgba(226, 108, 45, ${(0.82 * alpha).toFixed(3)})`);
      bodyGrad.addColorStop(1, `rgba(175, 68, 32, ${(0.72 * alpha).toFixed(3)})`);

      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(-s * 0.72, -h * 0.5);
      ctx.quadraticCurveTo(0, -h * 0.66, s * 0.72, -h * 0.5);
      ctx.quadraticCurveTo(s * 0.96, -h * 0.05, s * 0.58, h * 0.5);
      ctx.lineTo(-s * 0.58, h * 0.5);
      ctx.quadraticCurveTo(-s * 0.96, -h * 0.05, -s * 0.72, -h * 0.5);
      ctx.closePath();
      ctx.fill();

      // Đốm lửa nến rực sáng ở đáy đèn trời
      ctx.fillStyle = `rgba(255, 252, 232, ${(0.95 * flicker * alpha).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(0, h * 0.34, s * 0.24, s * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const drawFrame = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const t = (now - startTime) / 1000;
      const W = window.innerWidth;
      const H = window.innerHeight;

      ctx.clearRect(0, 0, W, H);

      // Khi người dùng vừa bấm thả đèn: thả thêm 14 đèn trời rạng rỡ + 1 vệt sao băng cầu nguyện
      if (releasedRef.current && !burstSpawned) {
        burstSpawned = true;
        for (let i = 0; i < 14; i++) {
          const l = createLantern(false, true);
          l.y = H + 15 + Math.random() * 140;
          lanterns.push(l);
        }
        shootingStar = {
          x: W * 0.18,
          y: H * 0.14,
          vx: W * 0.55,
          vy: H * 0.16,
          age: 0,
          maxAge: 1.15
        };
      }

      // 1. Vẽ các vì sao nhấp nháy
      stars.forEach((st) => {
        const tw = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * st.speed + st.phase));
        ctx.fillStyle = `rgba(255, 240, 200, ${(tw * 0.75).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(st.x % W, st.y % H, st.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // 2. Vẽ vệt sao băng lướt nhẹ qua bầu trời khi thả điều ước
      if (shootingStar) {
        shootingStar.age += dt;
        if (shootingStar.age < shootingStar.maxAge) {
          shootingStar.x += shootingStar.vx * dt;
          shootingStar.y += shootingStar.vy * dt;
          const p = shootingStar.age / shootingStar.maxAge;
          const alpha = Math.sin(p * Math.PI);
          const tailLen = 135;
          const norm = Math.hypot(shootingStar.vx, shootingStar.vy) || 1;
          const tx = shootingStar.x - (shootingStar.vx / norm) * tailLen;
          const ty = shootingStar.y - (shootingStar.vy / norm) * tailLen;

          const grad = ctx.createLinearGradient(shootingStar.x, shootingStar.y, tx, ty);
          grad.addColorStop(0, `rgba(255, 250, 225, ${(0.95 * alpha).toFixed(3)})`);
          grad.addColorStop(0.35, `rgba(253, 211, 120, ${(0.5 * alpha).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(253, 186, 116, 0)');

          ctx.strokeStyle = grad;
          ctx.lineWidth = 2.4;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(shootingStar.x, shootingStar.y);
          ctx.lineTo(tx, ty);
          ctx.stroke();

          ctx.fillStyle = `rgba(255, 255, 240, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(shootingStar.x, shootingStar.y, 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3. Vẽ các đèn trời bay lên êm ái (sắp xếp theo chiều sâu)
      const speedBoost = releasedRef.current ? 1.55 : 1.0;
      lanterns.sort((a, b) => a.depth - b.depth);
      lanterns.forEach((l) => {
        l.y += l.vy * speedBoost * dt;
        l.x += Math.sin(t * l.swayFreq + l.phase) * l.swayAmp * dt;

        if (l.y < -80) {
          l.y = H + 50 + Math.random() * 90;
          l.x = Math.random() * W;
        }
        drawLantern(l, t);
      });

      // 4. Vẽ đom đóm / bụi vàng bay chậm lấp lánh
      fireflies.forEach((f) => {
        f.x += (f.vx + Math.sin(t * 1.3 + f.phase) * 8) * dt;
        f.y += f.vy * speedBoost * dt;
        if (f.y < -10) {
          f.y = H + 10;
          f.x = Math.random() * W;
        }
        if (f.x < -10) f.x = W + 10;
        if (f.x > W + 10) f.x = -10;

        const glow = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 3.2 + f.phase));
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 3.6);
        g.addColorStop(0, `rgba(255, 236, 170, ${(0.85 * glow).toFixed(3)})`);
        g.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r * 3.6, 0, Math.PI * 2);
        ctx.fill();
      });

      animId = requestAnimationFrame(drawFrame);
    };

    animId = requestAnimationFrame(drawFrame);

    return () => {
      if (animId) cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none"
    />
  );
}

// Chiếc đèn trời ước nguyện phát sáng riêng của Huyền Trân (có họa tiết cỏ 4 lá vàng tinh tế)
function HeroWishLantern({ size = 'md' }) {
  const dims = size === 'lg' ? 'w-28 h-36 sm:w-32 sm:h-40' : 'w-20 h-24';

  return (
    <div className={`relative mx-auto flex items-center justify-center ${dims}`}>
      {/* Hào quang tỏa sáng ấm áp */}
      <motion.div
        animate={{ scale: [1, 1.14, 1], opacity: [0.55, 0.85, 0.55] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -inset-6 rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(251,191,36,0.55) 0%, rgba(244,114,182,0.18) 52%, transparent 74%)',
          filter: 'blur(16px)'
        }}
      />

      <motion.svg
        viewBox="0 0 120 150"
        className="relative w-full h-full drop-shadow-[0_0_24px_rgba(251,191,36,0.65)]"
        animate={{ y: [0, -5, 0], rotate: [-1.2, 1.2, -1.2] }}
        transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <defs>
          <radialGradient id="lanternGlow" cx="50%" cy="62%" r="60%">
            <stop offset="0%" stopColor="#fffbeb" />
            <stop offset="38%" stopColor="#fde68a" />
            <stop offset="72%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#c2410c" />
          </radialGradient>
          <linearGradient id="lanternRim" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#92400e" />
            <stop offset="50%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#92400e" />
          </linearGradient>
        </defs>

        {/* Thân đèn trời giấy lụa phát sáng */}
        <path
          d="M 28 24 Q 60 6 92 24 Q 108 68 84 122 L 36 122 Q 12 68 28 24 Z"
          fill="url(#lanternGlow)"
          stroke="rgba(254, 243, 199, 0.65)"
          strokeWidth="1.5"
        />

        {/* Gân giấy lụa mảnh tự nhiên */}
        <path d="M 46 17 Q 42 70 46 122" fill="none" stroke="rgba(180, 83, 9, 0.24)" strokeWidth="1.1" />
        <path d="M 74 17 Q 78 70 74 122" fill="none" stroke="rgba(180, 83, 9, 0.24)" strokeWidth="1.1" />

        {/* Biểu tượng cỏ 4 lá vàng tinh tế in chìm giữa đèn trời */}
        <g transform="translate(60, 62) scale(0.95)" opacity="0.65">
          <path d="M0,0 C-5,-11 -16,-11 -14,-2 C-12,3 -4,3 0,0 Z" fill="#fef3c7" />
          <path d="M0,0 C5,-11 16,-11 14,-2 C12,3 4,3 0,0 Z" fill="#fef3c7" />
          <path d="M0,0 C-11,4 -11,15 -2,14 C3,12 3,4 0,0 Z" fill="#fef3c7" />
          <path d="M0,0 C11,4 11,15 2,14 C-3,12 -3,4 0,0 Z" fill="#fef3c7" />
          <path d="M0,2 Q-1,12 -5,19" fill="none" stroke="#fef3c7" strokeWidth="1.5" strokeLinecap="round" />
        </g>

        {/* Vành đáy đèn trời */}
        <ellipse cx="60" cy="122" rx="24" ry="5.5" fill="url(#lanternRim)" />

        {/* Ngọn lửa ấm rực rỡ bên trong đáy đèn */}
        <motion.ellipse
          cx="60"
          cy="115"
          rx="11"
          ry="7"
          fill="#fffef5"
          animate={{ opacity: [0.85, 1, 0.85], rx: [10.5, 12, 10.5] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
        />
      </motion.svg>
    </div>
  );
}

export default function WishModal({ isOpen, onClose, isMuted }) {
  const [wishText, setWishText] = useState('');
  const [isReleased, setIsReleased] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setWishText('');
      setIsReleased(false);
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isOpen]);

  const handleReleaseWish = () => {
    if (isReleased) return;
    setIsReleased(true);

    if (!isMuted) {
      playWishGrantedChime();
    }

    // Giữ chiếc đèn ước nguyện & dòng chữ vừa đủ êm ái (4.8 giây) để Trân kịp đọc trọn vẹn rồi mờ dần sang pháo hoa
    timerRef.current = setTimeout(() => {
      onClose();
    }, 4800);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 select-none overflow-y-auto">
          {/* Bầu trời đêm ấm áp phủ ánh sao & ánh hoàng hôn vàng dịu */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.0 }}
            className="fixed inset-0"
            style={{
              background:
                'radial-gradient(ellipse at 50% 85%, rgba(120, 53, 15, 0.52) 0%, rgba(30, 18, 36, 0.88) 48%, rgba(8, 10, 22, 0.96) 100%)',
              backdropFilter: 'blur(6px)'
            }}
          />

          {/* Canvas 60fps Đèn Trời Bay & Đom Đóm & Sao Băng */}
          <SkyLanternsCanvas isReleased={isReleased} />

          <AnimatePresence mode="wait">
            {!isReleased ? (
              /* GIAI ĐOẠN 1: KHUNG ƯỚC NGUYỆN ẤM ÁP, TINH TẾ & SÂU LẮNG */
              <motion.div
                key="wish-card"
                initial={{ scale: 0.9, opacity: 0, y: 28 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.94, opacity: 0, y: -24 }}
                transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 w-full max-w-lg my-auto px-5 py-7 sm:px-10 sm:py-10 rounded-[1.75rem] sm:rounded-[2rem] text-center overflow-hidden border border-amber-200/35 shadow-[0_20px_80px_rgba(245,158,11,0.28)]"
                style={{
                  background:
                    'linear-gradient(165deg, rgba(48, 25, 22, 0.78) 0%, rgba(28, 16, 28, 0.84) 55%, rgba(62, 26, 20, 0.80) 100%)',
                  backdropFilter: 'blur(18px)'
                }}
              >
                {/* Ánh sáng nến ấm dịu bên trong viền khung */}
                <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-72 h-44 bg-amber-400/20 blur-3xl rounded-full pointer-events-none" />
                <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 w-64 h-36 bg-rose-400/18 blur-3xl rounded-full pointer-events-none" />
                {/* Viền chỉ vàng kim mảnh sang trọng */}
                <div className="absolute inset-2.5 rounded-[1.5rem] border border-amber-300/20 pointer-events-none" />

                {/* Chiếc đèn trời tỏa sáng trung tâm */}
                <div className="relative z-10 mb-3">
                  <HeroWishLantern size="md" />
                </div>

                {/* Dòng dẫn nhẹ nhàng */}
                <p className="relative z-10 text-[11px] sm:text-xs uppercase tracking-[0.22em] font-semibold text-amber-300/90 mb-2.5">
                  {birthdayConfig.wishEyebrow}
                </p>

                {/* Tiêu đề chính ấm áp */}
                <h2 className="relative z-10 text-2xl sm:text-[1.75rem] font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-amber-100 via-amber-200 to-rose-200 tracking-tight mb-4 leading-snug">
                  {birthdayConfig.wishTitle}
                </h2>

                {/* Lời nhắn sâu lắng, chân thành */}
                <p className="relative z-10 text-amber-50/85 text-sm sm:text-[15px] leading-relaxed mb-6 font-normal max-w-md mx-auto">
                  {birthdayConfig.wishDescription}
                </p>

                {/* Ô gửi khẽ điều ước lên đèn trời (Hoàn toàn tùy chọn, không bắt buộc) */}
                <div className="relative z-10 mb-6">
                  <input
                    type="text"
                    value={wishText}
                    onChange={(e) => setWishText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleReleaseWish();
                    }}
                    maxLength={90}
                    placeholder={birthdayConfig.wishPlaceholder}
                    className="w-full px-4 py-3 rounded-2xl bg-amber-50/10 border border-amber-200/30 text-amber-50 placeholder-amber-100/50 text-base sm:text-sm text-center focus:outline-none focus:border-amber-300/80 focus:bg-amber-50/15 transition-all select-text"
                  />
                </div>

                {/* Nút thả đèn ước nguyện lên bầu trời đêm */}
                <motion.button
                  whileHover={{ scale: 1.03, boxShadow: '0 8px 34px rgba(251,191,36,0.55)' }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleReleaseWish}
                  className="relative z-10 w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-amber-300 via-amber-400 to-rose-400 text-slate-950 font-extrabold text-sm sm:text-base shadow-[0_6px_28px_rgba(251,191,36,0.45)] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{birthdayConfig.wishButtonText}</span>
                  <Heart className="w-4 h-4 fill-rose-700 text-rose-700" />
                </motion.button>
              </motion.div>
            ) : (
              /* GIAI ĐOẠN 2: CHIẾC ĐÈN ƯỚC NGUYỆN CỦA TRÂN BAY LÊN GIỮA TRỜI SAO */
              <motion.div
                key="wish-released"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.7 }}
                className="relative z-10 flex flex-col items-center justify-center text-center px-6 max-w-lg"
              >
                {/* Đèn trời mang điều ước từ từ bay vút lên cao giữa trời sao */}
                <motion.div
                  initial={{ y: 40, scale: 1.05, opacity: 0.9 }}
                  animate={{ y: -165, scale: 0.65, opacity: [1, 1, 0.9, 0] }}
                  transition={{ duration: 4.5, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col items-center"
                >
                  <HeroWishLantern size="lg" />
                  {wishText.trim() && (
                    <motion.p
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: [0, 0.95, 0.9, 0] }}
                      transition={{ duration: 4.2, times: [0, 0.15, 0.78, 1] }}
                      className="mt-2 px-4 py-1.5 rounded-full bg-amber-950/55 border border-amber-300/35 text-amber-100 text-xs sm:text-sm italic max-w-xs truncate backdrop-blur-sm"
                    >
                      “{wishText.trim()}”
                    </motion.p>
                  )}
                </motion.div>

                {/* Giữ duy nhất dòng chữ chính dịu dàng, hiện đủ lâu để đọc trọn vẹn rồi mờ dần trước khi chuyển cảnh */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: [0, 1, 1, 0], y: [20, 0, 0, -8] }}
                  transition={{
                    duration: 4.35,
                    delay: 0.35,
                    times: [0, 0.2, 0.82, 1],
                    ease: 'easeInOut'
                  }}
                  className="-mt-10"
                >
                  <h3 className="font-editorial text-2xl sm:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-100 via-amber-200 to-rose-200 drop-shadow-[0_2px_18px_rgba(251,191,36,0.4)] leading-snug">
                    {birthdayConfig.wishReleasedTitle}
                  </h3>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </AnimatePresence>
  );
}
