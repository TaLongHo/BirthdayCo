import React, { useState, useEffect } from 'react';
import CurtainOverlay from './components/CurtainOverlay';
import BanquetBackground from './components/BanquetBackground';
import CakeSpotlight from './components/CakeSpotlight';
import WishModal from './components/WishModal';
import FireworksCanvas from './components/FireworksCanvas';
import BirthdayCard from './components/BirthdayCard';
import { playHappyBirthdayMelody, stopHappyBirthdayMelody, unlockAudioContext } from './utils/audioSynthesizer';

export default function App() {
  const [stage, setStage] = useState(0);
  const [isCurtainOpen, setIsCurtainOpen] = useState(false);
  const [isLit, setIsLit] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  // Giai đoạn 0 -> Giai đoạn 1: Mở tấm màn & mở khóa âm thanh đồng bộ cho iPhone/Android
  const handleCurtainClick = () => {
    if (stage === 0) {
      unlockAudioContext();
      setIsCurtainOpen(true);
      setStage(1);
    }
  };

  // Giai đoạn 1 -> Giai đoạn 2 & 3: Khóa tương tác tức thì (Anti Double-Click) & Phản hồi tức thì
  const handleTableClick = () => {
    if (stage === 1 && !isTransitioning) {
      unlockAudioContext();
      setIsTransitioning(true); // Khóa ngay lập tức để không thể bấm lần 2!

      // Dừng 1.8 giây từ tốn thắp sáng không gian
      setTimeout(() => {
        setIsLit(true);
        playHappyBirthdayMelody();
        setStage(2);

        // Chuyển mượt sang bánh kem sau 1.5s
        setTimeout(() => {
          setStage(3);
          setIsTransitioning(false);
        }, 1500);
      }, 1800);
    }
  };

  // Giai đoạn 3 -> Giai đoạn 4: Hoàn tất thổi nến -> Mở hộp thoại ước
  const handleCandleBlown = () => {
    setStage(4);
  };

  // Giai đoạn 4 -> Giai đoạn 5: Nhấn ước xong -> Mở pháo hoa & Đứng yên tại bàn tiệc (KHÔNG TỰ ĐỘNG MỞ THƯ)
  const handleWishComplete = () => {
    setStage(5);
  };

  // Giai đoạn 5 -> Giai đoạn 6: CHỈ KHI BẤM ĐÚNG VÀO THIỆP TRÊN BÀN MỚI MỞ THƯ
  const handleOpenCard = () => {
    setStage(6);
  };

  const handleCloseCard = () => {
    setStage(5);
  };

  // Bật / Tắt âm thanh
  const handleToggleMute = () => {
    if (isMuted) {
      setIsMuted(false);
      playHappyBirthdayMelody();
    } else {
      setIsMuted(true);
      stopHappyBirthdayMelody();
    }
  };

  // Dọn dẹp âm thanh khi component unmount
  useEffect(() => {
    return () => {
      stopHappyBirthdayMelody();
    };
  }, []);

  return (
    <div className="relative w-full h-screen h-[100dvh] overflow-hidden bg-slate-950 font-sans select-none">
      {/* 1. Tấm màn nhung ở Giai đoạn 0 */}
      <CurtainOverlay 
        isOpen={isCurtainOpen} 
        onClick={handleCurtainClick} 
      />

      {/* 2. Khung cảnh Bàn Tiệc Sinh Nhật (Giai đoạn 1 -> 6) */}
      <BanquetBackground 
        stage={stage}
        isLit={isLit}
        isTransitioning={isTransitioning}
        onTableClick={handleTableClick}
        onCardClick={handleOpenCard}
      />

      {/* 3. Bánh Kem Chân Thực & Đếm ngược Thổi Nến từ tốn (Giai đoạn 3) */}
      <CakeSpotlight 
        isActive={stage === 3}
        onCandleBlown={handleCandleBlown}
        isMuted={isMuted}
      />

      {/* 4. Khoảnh khắc Ước Nguyện & Thả Đèn Trời (Giai đoạn 4 - Đứng yên chờ bấm) */}
      <WishModal 
        isOpen={stage === 4}
        onClose={handleWishComplete}
        isMuted={isMuted}
      />

      {/* 5. Pháo hoa & Kim tuyến rơi rực rỡ (Giai đoạn 5 & 6) */}
      <FireworksCanvas 
        isActive={stage >= 5}
      />

      {/* 6. Tấm Thiệp Sinh Nhật (Chỉ mở khi click đúng thiệp ở Giai đoạn 6) */}
      <BirthdayCard 
        isOpen={stage === 6}
        onClose={handleCloseCard}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
      />
    </div>
  );
}
