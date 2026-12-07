import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Heart, Loader2 } from 'lucide-react';
import { birthdayConfig } from '../config';

export default function BanquetBackground({ stage, isLit, isTransitioning, onTableClick, onCardClick }) {
  const isDimmed = stage === 1;

  return (
    <div 
      onClick={isDimmed && !isTransitioning ? onTableClick : undefined}
      className={`relative w-full h-screen h-[100dvh] overflow-hidden transition-all duration-1000 select-none ${
        isDimmed && !isTransitioning ? 'cursor-pointer' : ''
      }`}
    >
      {/* ẢNH NỀN BÀN TIỆC CHÂN THỰC 8K */}
      <div 
        className="absolute inset-0 bg-cover bg-center transition-all duration-1500 transform scale-105"
        style={{
          backgroundImage: `url('./banquet-bg.jpg?v=2008')`,
          filter: isDimmed 
            ? 'brightness(0.22) contrast(1.25) blur(2px)' 
            : isLit 
              ? 'brightness(0.95) contrast(1.05)' 
              : 'brightness(0.45)'
        }}
      />

      {/* Gradient mộng mơ & Ánh sáng ấm áp */}
      <div 
        className={`absolute inset-0 transition-opacity duration-1500 pointer-events-none ${
          isLit 
            ? 'bg-gradient-to-b from-slate-950/40 via-amber-950/15 to-slate-950/60 opacity-100' 
            : 'bg-slate-950/75 opacity-90'
        }`}
      />

      {/* Hào quang tỏa ra từ cỗ bàn tiệc */}
      <div 
        className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(750px,100vw)] h-[min(500px,70dvh)] rounded-full transition-opacity duration-1500 pointer-events-none ${
          isLit ? 'opacity-80' : 'opacity-10'
        }`}
        style={{
          background: 'radial-gradient(circle, rgba(251, 191, 36, 0.28) 0%, rgba(245, 158, 11, 0.08) 50%, transparent 80%)',
          filter: 'blur(60px)'
        }}
      />

      {/* Dây đèn trang trí Fairy Lights nhấp nháy */}
      <div className={`absolute top-2 sm:top-0 inset-x-0 px-2 h-20 sm:h-28 flex justify-around items-start z-10 transition-opacity duration-1000 ${
        isLit ? 'opacity-100' : 'opacity-20'
      }`}>
        {[...Array(14)].map((_, i) => (
          <motion.div
            key={i}
            animate={{
              opacity: isLit ? [0.4, 1, 0.4] : 0.2,
              scale: isLit ? [0.8, 1.3, 0.8] : 0.7
            }}
            transition={{
              duration: 1.6 + (i % 4) * 0.3,
              repeat: Infinity,
              delay: i * 0.15
            }}
            className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-full bg-amber-300 shadow-[0_0_15px_#fbbf24] border border-amber-100/60"
          />
        ))}
      </div>

      {/* THÔNG BÁO GỢI Ý & PHẢN HỒI TỨC THÌ (Giai đoạn 1) */}
      {isDimmed && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-20 sm:top-28 inset-x-0 text-center z-30 px-4"
        >
          <div className="inline-flex items-center gap-2 sm:gap-2.5 px-4 sm:px-6 py-2.5 sm:py-3 rounded-full bg-slate-900/90 border border-amber-400/60 backdrop-blur-md text-amber-300 text-xs sm:text-base font-medium shadow-[0_0_30px_rgba(251,191,36,0.35)] max-w-[92vw]">
            {isTransitioning ? (
              <>
                <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400 animate-spin shrink-0" />
                <span>Đang chuẩn bị thắp sáng không gian... ✨</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400 animate-pulse shrink-0" />
                <span>{birthdayConfig.dimPrompt}</span>
              </>
            )}
          </div>
        </motion.div>
      )}

      {/* TẤM PHONG BÌ/THƯ BÍ MẬT ĐẶT TỰ NHIÊN TRÊN BÀN TIỆC (Hiển thị ở Stage 5 & 6) */}
      {stage >= 5 && (
        <div
          className="absolute bottom-8 sm:bottom-8 inset-x-0 px-4 flex justify-center z-30 pointer-events-none"
          style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
        >
          <motion.div
            initial={{ scale: 0, opacity: 0, y: 40 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ delay: 0.8, type: "spring", stiffness: 160, damping: 18 }}
            onClick={(e) => {
              e.stopPropagation();
              onCardClick();
            }}
            className="cursor-pointer group relative flex flex-col items-center pointer-events-auto max-w-full"
          >
            {/* Vòng Hào Quang Nhấp Nháy Gợi Ý Click */}
            <div className="absolute -inset-3 rounded-2xl bg-amber-400/30 blur-md group-hover:bg-amber-400/50 transition-all duration-300 animate-pulse" />

            {/* Khung Lời Mời Mở Thư Tinh Tế, Tự Nhiên (Không còn icon tròn cứng nhắc) */}
            <div className="relative px-5 sm:px-7 py-3 sm:py-3.5 rounded-2xl bg-[#1a0f0c]/88 border border-amber-300/65 backdrop-blur-md shadow-[0_10px_35px_rgba(0,0,0,0.78)] transform group-hover:-translate-y-1.5 group-hover:border-amber-200 transition-all duration-300 text-center">
              <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.22em] font-semibold text-amber-300/95 mb-0.5">
                Thư gửi Trân
              </p>
              <p className="font-letter text-xs sm:text-base font-medium text-amber-50 flex items-center justify-center gap-1.5 whitespace-nowrap">
                <span>Chạm vào đây để mở tâm thư</span>
                <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500 inline shrink-0" />
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
