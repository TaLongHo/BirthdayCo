import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { birthdayConfig } from '../config';

// 14 hạt bụi ánh sáng vàng mờ ảo bay chậm trong không gian huyền bí (không rối mắt, không dùng icon)
const DUST_MOTES = [
  { left: '12%', top: '24%', size: 3, dur: 6.5, delay: 0.2 },
  { left: '22%', top: '68%', size: 2.5, dur: 7.4, delay: 1.1 },
  { left: '31%', top: '38%', size: 2, dur: 5.8, delay: 0.6 },
  { left: '42%', top: '76%', size: 3, dur: 8.0, delay: 1.8 },
  { left: '49%', top: '18%', size: 2.5, dur: 6.2, delay: 0.4 },
  { left: '53%', top: '82%', size: 2, dur: 7.1, delay: 2.0 },
  { left: '61%', top: '28%', size: 3, dur: 6.8, delay: 0.9 },
  { left: '72%', top: '64%', size: 2.5, dur: 7.6, delay: 1.5 },
  { left: '84%', top: '34%', size: 3, dur: 6.4, delay: 0.3 },
  { left: '89%', top: '72%', size: 2, dur: 8.2, delay: 1.9 },
  { left: '17%', top: '48%', size: 2, dur: 7.0, delay: 2.3 },
  { left: '78%', top: '20%', size: 2.5, dur: 6.1, delay: 1.2 }
];

export default function CurtainOverlay({ isOpen, onClick }) {
  return (
    <AnimatePresence>
      {!isOpen && (
        <div
          onClick={onClick}
          className="fixed inset-0 z-50 overflow-hidden cursor-pointer flex items-center justify-center select-none"
        >
          {/* Lớp sương mờ sâu che kín khung cảnh bàn tiệc phía sau (giữ trọn sự bí ẩn, chỉ thoáng thấy ánh ấm rất mờ) */}
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 1.6, ease: 'easeOut' } }}
            className="absolute inset-0 bg-[#0d070a]/78 backdrop-blur-2xl z-10 pointer-events-none"
          />

          {/* Tấm màn nhung huyền bí bên trái */}
          <motion.div
            initial={{ x: 0 }}
            exit={{ x: '-100%', transition: { duration: 2.2, ease: [0.77, 0, 0.175, 1] } }}
            className="absolute top-0 bottom-0 left-0 w-1/2 z-20 shadow-[12px_0_50px_rgba(0,0,0,0.85)]"
            style={{
              backgroundColor: 'rgba(20, 9, 13, 0.92)',
              backgroundImage: `
                radial-gradient(ellipse at 100% 50%, rgba(217, 155, 67, 0.13) 0%, transparent 62%),
                repeating-linear-gradient(90deg, rgba(0, 0, 0, 0.42) 0px, rgba(48, 18, 24, 0.16) 28px, rgba(255, 225, 175, 0.025) 54px, rgba(0, 0, 0, 0.38) 82px)
              `
            }}
          />

          {/* Tấm màn nhung huyền bí bên phải */}
          <motion.div
            initial={{ x: 0 }}
            exit={{ x: '100%', transition: { duration: 2.2, ease: [0.77, 0, 0.175, 1] } }}
            className="absolute top-0 bottom-0 right-0 w-1/2 z-20 shadow-[-12px_0_50px_rgba(0,0,0,0.85)]"
            style={{
              backgroundColor: 'rgba(20, 9, 13, 0.92)',
              backgroundImage: `
                radial-gradient(ellipse at 0% 50%, rgba(217, 155, 67, 0.13) 0%, transparent 62%),
                repeating-linear-gradient(90deg, rgba(0, 0, 0, 0.42) 0px, rgba(48, 18, 24, 0.16) 28px, rgba(255, 225, 175, 0.025) 54px, rgba(0, 0, 0, 0.38) 82px)
              `
            }}
          />

          {/* Khe sáng vàng ấm hé nhẹ ngay giữa hai tấm màn (gợi cảm giác có điều kỳ diệu đang chờ phía sau) */}
          <motion.div
            initial={{ opacity: 0.45 }}
            animate={{ opacity: [0.35, 0.75, 0.35] }}
            exit={{ opacity: 0, transition: { duration: 0.6 } }}
            transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[2px] z-20 pointer-events-none"
            style={{
              background:
                'linear-gradient(to bottom, transparent 8%, rgba(251, 211, 128, 0.55) 38%, rgba(254, 240, 199, 0.85) 50%, rgba(251, 211, 128, 0.55) 62%, transparent 92%)',
              boxShadow: '0 0 28px 6px rgba(245, 176, 65, 0.25)'
            }}
          />

          {/* Quầng sáng huyền bí rất dịu tỏa ra từ trung tâm */}
          <motion.div
            exit={{ opacity: 0, transition: { duration: 0.7 } }}
            className="absolute w-[min(420px,90vw)] h-[min(420px,90vw)] rounded-full pointer-events-none z-20"
            style={{
              background:
                'radial-gradient(circle, rgba(245, 176, 65, 0.14) 0%, rgba(190, 82, 98, 0.06) 45%, transparent 72%)',
              filter: 'blur(35px)'
            }}
          />

          {/* Hạt bụi ánh sáng trôi chậm trong không gian tối */}
          <motion.div
            exit={{ opacity: 0, transition: { duration: 0.6 } }}
            className="absolute inset-0 z-20 pointer-events-none overflow-hidden"
          >
            {DUST_MOTES.map((m, i) => (
              <motion.span
                key={i}
                style={{ left: m.left, top: m.top, width: m.size, height: m.size }}
                animate={{
                  y: [0, -26, 0],
                  opacity: [0.12, 0.6, 0.12]
                }}
                transition={{
                  duration: m.dur,
                  delay: m.delay,
                  repeat: Infinity,
                  ease: 'easeInOut'
                }}
                className="absolute rounded-full bg-amber-200/80 shadow-[0_0_8px_rgba(251,191,36,0.75)]"
              />
            ))}
          </motion.div>

          {/* NỘI DUNG TRUNG TÂM TỐI GIẢN, SANG TRỌNG & KÍCH THÍCH TÒ MÒ */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: -12, transition: { duration: 0.7, ease: 'easeIn' } }}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-30 text-center px-6 max-w-xl"
          >
            {/* Tiêu đề chính phông serif thanh lịch, mềm mại và dễ nhìn */}
            <h1 className="font-editorial text-4xl sm:text-6xl font-semibold tracking-wide text-transparent bg-clip-text bg-gradient-to-b from-amber-50 via-amber-200 to-amber-300 drop-shadow-[0_6px_24px_rgba(0,0,0,0.75)] leading-tight">
              Happy Birthday
            </h1>

            <p className="font-editorial italic text-2xl sm:text-4xl text-amber-100/95 tracking-wide mt-2 mb-7 drop-shadow-[0_4px_16px_rgba(0,0,0,0.75)]">
              {birthdayConfig.nickname}
            </p>

            {/* Lời nhắn thân thiện, ấm áp */}
            <p className="font-letter text-amber-50/90 text-base sm:text-lg font-normal tracking-wide mb-10 leading-relaxed">
              {birthdayConfig.curtainSubtitle}
            </p>

            {/* Nút bấm mời gọi vén màn (tối giản, không chữ phụ bên dưới) */}
            <div className="flex flex-col items-center">
              <motion.button
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                animate={{
                  boxShadow: [
                    '0 0 22px rgba(251, 191, 36, 0.22)',
                    '0 0 38px rgba(251, 191, 36, 0.48)',
                    '0 0 22px rgba(251, 191, 36, 0.22)'
                  ]
                }}
                transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                className="relative overflow-hidden px-9 py-3.5 rounded-full bg-gradient-to-r from-amber-200/15 via-amber-300/20 to-rose-200/15 border border-amber-200/60 text-amber-100 font-medium text-sm sm:text-base tracking-wider backdrop-blur-md hover:bg-amber-200/25 hover:border-amber-200 transition-colors cursor-pointer"
              >
                <span>{birthdayConfig.curtainPrompt}</span>
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
