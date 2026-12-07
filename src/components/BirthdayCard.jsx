import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Volume2, VolumeX, PenTool } from 'lucide-react';
import { birthdayConfig } from '../config';

// Họa tiết góc thủ công Vector SVG sắc nét chuẩn in ấn: Cỏ 4 lá + Hoa mười giờ + Nhánh vàng kim
function CornerBotanical({ flipX = false, flipY = false }) {
  const transform = `scale(${flipX ? -1 : 1}, ${flipY ? -1 : 1})`;
  return (
    <svg
      viewBox="0 0 110 110"
      className="w-12 h-12 sm:w-20 sm:h-20 pointer-events-none select-none"
      style={{ transform }}
      aria-hidden="true"
    >
      {/* Khung hoa văn góc cổ điển mạ vàng */}
      <path
        d="M 8 54 L 8 14 Q 8 8 14 8 L 54 8"
        fill="none"
        stroke="#c59944"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M 14 42 L 14 18 Q 14 14 18 14 L 42 14"
        fill="none"
        stroke="#d6b062"
        strokeWidth="0.75"
        strokeOpacity="0.8"
      />

      {/* Nhánh dây leo mảnh mạ vàng */}
      <path
        d="M 15 16 Q 38 14 58 22 M 16 16 Q 14 38 22 58"
        fill="none"
        stroke="#b88c3a"
        strokeWidth="1"
        strokeOpacity="0.65"
        strokeLinecap="round"
      />

      {/* Bông cỏ 4 lá xanh ngọc dịu có gân vàng */}
      <g transform="translate(27, 27) rotate(-18)">
        <path d="M0,0 C-4,-11 -15,-10 -12,-1 C-10,4 -3,3 0,0 Z" fill="#4f7c59" fillOpacity="0.88" />
        <path d="M0,0 C4,-11 15,-10 12,-1 C10,4 3,3 0,0 Z" fill="#5e8c68" fillOpacity="0.88" />
        <path d="M0,0 C-11,4 -10,15 -1,12 C4,10 3,3 0,0 Z" fill="#5e8c68" fillOpacity="0.88" />
        <path d="M0,0 C11,4 10,15 1,12 C-4,10 -3,3 0,0 Z" fill="#467050" fillOpacity="0.88" />
        <path d="M0,0 L-6,-5 M0,0 L6,-5 M0,0 L-5,6 M0,0 L5,6" stroke="#e9cf8b" strokeWidth="0.65" strokeOpacity="0.8" />
        <circle cx="0" cy="0" r="1.4" fill="#e9cf8b" />
      </g>

      {/* Nhánh cỏ 4 lá nhỏ xinh phía trên */}
      <g transform="translate(56, 20) rotate(22) scale(0.62)">
        <path d="M0,0 C-4,-11 -15,-10 -12,-1 C-10,4 -3,3 0,0 Z" fill="#689570" fillOpacity="0.82" />
        <path d="M0,0 C4,-11 15,-10 12,-1 C10,4 3,3 0,0 Z" fill="#527d5b" fillOpacity="0.82" />
        <path d="M0,0 C-11,4 -10,15 -1,12 C4,10 3,3 0,0 Z" fill="#527d5b" fillOpacity="0.82" />
        <path d="M0,0 C11,4 10,15 1,12 C-4,10 -3,3 0,0 Z" fill="#689570" fillOpacity="0.82" />
      </g>

      {/* Bông Hoa Mười Giờ (Moss Rose) nhiều lớp cánh hồng phấn ấm áp */}
      <g transform="translate(22, 54) scale(0.82)">
        <circle cx="-5" cy="-4" r="5.5" fill="#d97b8a" fillOpacity="0.82" />
        <circle cx="5" cy="-4" r="5.5" fill="#e38d9b" fillOpacity="0.82" />
        <circle cx="6" cy="4" r="5.5" fill="#d26c7d" fillOpacity="0.82" />
        <circle cx="-6" cy="4" r="5.5" fill="#e38d9b" fillOpacity="0.82" />
        <circle cx="0" cy="-7" r="5" fill="#eba0ac" fillOpacity="0.85" />
        <circle cx="0" cy="6" r="5" fill="#d97b8a" fillOpacity="0.85" />
        <circle cx="0" cy="0" r="3.4" fill="#eab308" />
        <circle cx="0" cy="0" r="1.5" fill="#fef3c7" />
      </g>

      <circle cx="42" cy="14" r="1.3" fill="#c59944" fillOpacity="0.7" />
      <circle cx="15" cy="40" r="1.2" fill="#c59944" fillOpacity="0.7" />
      <circle cx="38" cy="36" r="1.0" fill="#d4a74e" fillOpacity="0.55" />
    </svg>
  );
}

// Biểu tượng đầu thiệp: Trang sách mở + Cỏ 4 lá (tôn vinh cô giáo tiếng Anh tương lai)
function LiteraryCloverCrest() {
  return (
    <svg
      viewBox="0 0 180 54"
      className="w-36 sm:w-40 h-10 mx-auto pointer-events-none select-none"
      aria-hidden="true"
    >
      <path d="M 10 34 Q 36 34 58 34" fill="none" stroke="#c59944" strokeWidth="0.9" strokeOpacity="0.65" />
      <path d="M 122 34 Q 144 34 170 34" fill="none" stroke="#c59944" strokeWidth="0.9" strokeOpacity="0.65" />
      <circle cx="16" cy="34" r="1.6" fill="#c59944" fillOpacity="0.7" />
      <circle cx="164" cy="34" r="1.6" fill="#c59944" fillOpacity="0.7" />

      <path
        d="M 90 42 C 80 35 68 35 61 38 L 61 24 C 69 21 81 22 90 29 C 99 22 111 21 119 24 L 119 38 C 112 35 100 35 90 42 Z"
        fill="#fdf7ea"
        stroke="#b88936"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path d="M 90 29 L 90 42" stroke="#b88936" strokeWidth="1" />
      <path d="M 67 28 Q 76 27 84 31 M 67 33 Q 76 32 84 36" fill="none" stroke="#d4af65" strokeWidth="0.8" />
      <path d="M 113 28 Q 104 27 96 31 M 113 33 Q 104 32 96 36" fill="none" stroke="#d4af65" strokeWidth="0.8" />

      <g transform="translate(90, 15) scale(0.72)">
        <path d="M0,0 C-4,-11 -14,-10 -11,-1 C-9,4 -3,3 0,0 Z" fill="#4f7c59" />
        <path d="M0,0 C4,-11 14,-10 11,-1 C9,4 3,3 0,0 Z" fill="#5e8c68" />
        <path d="M0,0 C-10,4 -9,14 -1,11 C4,9 3,3 0,0 Z" fill="#5e8c68" />
        <path d="M0,0 C10,4 9,14 1,11 C-4,9 -3,3 0,0 Z" fill="#456e4e" />
        <circle cx="0" cy="0" r="1.6" fill="#e8c878" />
      </g>
    </svg>
  );
}

export default function BirthdayCard({ isOpen, onClose, isMuted, onToggleMute }) {
  const [typedLines, setTypedLines] = useState([]);
  const [currentLineIndex, setCurrentLineIndex] = useState(0);
  const [currentCharIndex, setCurrentCharIndex] = useState(0);

  const scrollContainerRef = useRef(null);
  const lines = birthdayConfig.letterContent;
  const isFinishedTyping = currentLineIndex >= lines.length;

  // Reset hiệu ứng viết chữ mỗi khi mở lại thiệp
  useEffect(() => {
    if (isOpen) {
      setTypedLines([]);
      setCurrentLineIndex(0);
      setCurrentCharIndex(0);
    }
  }, [isOpen]);

  // Hiệu ứng viết chữ tự nhiên từng nét (nghỉ nhẹ ở dấu phẩy, chấm câu và chuyển đoạn)
  useEffect(() => {
    if (!isOpen || currentLineIndex >= lines.length) return;

    const currentFullLine = lines[currentLineIndex];

    if (currentCharIndex < currentFullLine.length) {
      const char = currentFullLine[currentCharIndex];
      let delay = 26 + ((currentCharIndex * 7) % 14);
      if (char === ',' || char === '—') delay = 145;
      else if (char === '.' || char === '!' || char === '?') delay = 290;
      else if (char === ' ') delay = 22;

      const timer = setTimeout(() => {
        setTypedLines((prev) => {
          const updated = [...prev];
          updated[currentLineIndex] = currentFullLine.slice(0, currentCharIndex + 1);
          return updated;
        });
        setCurrentCharIndex((prev) => prev + 1);
      }, delay);

      return () => clearTimeout(timer);
    } else {
      const timer = setTimeout(() => {
        setCurrentLineIndex((prev) => prev + 1);
        setCurrentCharIndex(0);
      }, 480);
      return () => clearTimeout(timer);
    }
  }, [isOpen, lines, currentLineIndex, currentCharIndex]);

  // Cuộn mượt theo dòng chữ đang viết
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (el && !isFinishedTyping) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
  }, [typedLines, isFinishedTyping]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center p-3 sm:p-5 select-none overflow-y-auto print:p-0 print:static print:block">
          {/* Nền tối ấm áp làm nổi bật tấm thiệp giấy ngà */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/82 backdrop-blur-md print:hidden"
          />

          {/* THANH ĐIỀU KHIỂN NHỎ GỌN PHÍA TRÊN (ẨN KHI IN) */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="relative z-20 w-full max-w-[560px] flex items-center justify-between mb-2.5 px-1 print:hidden"
          >
            <button
              onClick={onToggleMute}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-900/75 border border-amber-300/35 text-amber-100 text-xs font-medium hover:bg-slate-900 transition-colors cursor-pointer backdrop-blur-md"
            >
              {isMuted ? (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-rose-400" />
                  <span>Bật nhạc</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                  <span>Đang phát nhạc</span>
                </>
              )}
            </button>

            <button
              onClick={onClose}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-900/75 border border-amber-300/35 text-amber-100 text-xs font-medium hover:bg-slate-900 transition-colors cursor-pointer backdrop-blur-md"
            >
              <span>Đóng thiệp</span>
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>

          {/* TẤM THIỆP SINH NHẬT HOÀN CHỈNH CHUẨN IN ẤN A5 & MƯỢT TRÊN MỌI MÀN HÌNH */}
          <motion.div
            id="printable-birthday-card"
            initial={{ scale: 0.86, opacity: 0, y: 32 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.88, opacity: 0, y: 24 }}
            transition={{ type: 'spring', stiffness: 165, damping: 22 }}
            className="relative z-10 w-full max-w-[560px] max-h-[84dvh] flex flex-col rounded-2xl stationery-paper text-[#2f1d17] shadow-[0_25px_90px_rgba(0,0,0,0.75),0_0_50px_rgba(245,188,82,0.28)] border-2 border-[#cfa353] overflow-hidden print:max-h-none"
          >
            {/* Viền chỉ vàng kim tinh xảo lồng bên trong */}
            <div className="absolute inset-2 sm:inset-3.5 rounded-xl border border-[#cfa353]/55 pointer-events-none z-10" />
            <div className="absolute inset-[12px] sm:inset-[18px] rounded-[10px] border border-[#cfa353]/25 pointer-events-none z-10" />

            {/* Họa tiết 4 góc: Cỏ 4 lá & Hoa mười giờ sắc nét chuẩn vector in ấn */}
            <div className="absolute top-1 left-1 z-10"><CornerBotanical /></div>
            <div className="absolute top-1 right-1 z-10"><CornerBotanical flipX /></div>
            <div className="absolute bottom-1 left-1 z-10"><CornerBotanical flipY /></div>
            <div className="absolute bottom-1 right-1 z-10"><CornerBotanical flipX flipY /></div>

            {/* NỘI DUNG CHÍNH TRÊN MẶT GIẤY THIỆP */}
            <div className="relative z-20 px-5 pt-6 pb-6 sm:px-12 sm:pt-9 sm:pb-9 flex flex-col flex-1 min-h-0">
              {/* PHẦN ĐẦU THIỆP: BIỂU TƯỢNG SÁCH & CỎ 4 LÁ + TIÊU ĐỀ */}
              <div className="text-center mb-3 sm:mb-3.5 shrink-0">
                <LiteraryCloverCrest />

                <p className="mt-1 text-[10px] sm:text-[11px] uppercase tracking-[0.3em] sm:tracking-[0.34em] font-semibold text-[#a0742b]">
                  {birthdayConfig.cardEyebrow}
                </p>

                <h2 className="font-editorial text-2xl sm:text-[2.05rem] font-bold text-[#3f1f1b] tracking-tight mt-0.5 leading-tight">
                  {birthdayConfig.cardSubtitle}
                </h2>

                <p className="font-letter italic text-[11px] sm:text-xs text-[#8a653c] mt-1.5 max-w-xs sm:max-w-sm mx-auto leading-relaxed px-2">
                  “{birthdayConfig.cardEpigraph}”
                </p>

                <div className="mt-2.5 sm:mt-3 flex items-center justify-center gap-2.5">
                  <span className="h-[1px] w-12 sm:w-14 bg-gradient-to-r from-transparent to-[#c89c49]/75" />
                  <span className="w-1.5 h-1.5 rotate-45 bg-[#c89c49]" />
                  <span className="h-[1px] w-12 sm:w-14 bg-gradient-to-l from-transparent to-[#c89c49]/75" />
                </div>
              </div>

              {/* PHẦN THÂN THIỆP: DÒNG KẺ GIẤY THƯ TAY + CHỮ VIẾT DẦN DẦN TỰ NHIÊN */}
              <div
                ref={scrollContainerRef}
                className="print-hide-scroll relative flex-1 min-h-[224px] overflow-y-auto overscroll-contain px-1.5 sm:px-3 py-1 stationery-lines select-text"
              >
                <div className="font-letter text-[14px] sm:text-[15.5px] leading-[32px] text-[#352019] space-y-8 min-h-[256px]">
                  {lines.map((_, index) => {
                    const text = typedLines[index];
                    const isActiveLine = index === currentLineIndex && !isFinishedTyping;
                    if (text === undefined && !isActiveLine) return null;

                    return (
                      <p key={index} className="m-0">
                        {text || ''}
                        {isActiveLine && (
                          <motion.span
                            animate={{ opacity: [0.35, 1, 0.35], y: [0, -1.5, 0] }}
                            transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
                            className="inline-flex items-center ml-1 align-middle text-[#b27f2a] print:hidden"
                          >
                            <PenTool className="w-3.5 h-3.5 -rotate-90" />
                          </motion.span>
                        )}
                      </p>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
