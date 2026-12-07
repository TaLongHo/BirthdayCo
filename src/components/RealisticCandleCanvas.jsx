import React, { useEffect, useRef } from 'react';

// Tọa độ chính xác từng tim nến (theo tỉ lệ 0..1 của bức ảnh 1024x1024 birthday-cake.jpg)
const CANDLE_WICKS = [
  { x: 386 / 1024, y: 209 / 1024, delay: 0.00, heightBoost: 1.05, seed: 1.1 },
  { x: 409 / 1024, y: 206 / 1024, delay: 0.04, heightBoost: 0.95, seed: 2.3 },
  { x: 422 / 1024, y: 213 / 1024, delay: 0.02, heightBoost: 1.12, seed: 3.7 },
  { x: 443 / 1024, y: 208 / 1024, delay: 0.07, heightBoost: 0.92, seed: 4.9 },
  { x: 470 / 1024, y: 207 / 1024, delay: 0.10, heightBoost: 1.00, seed: 6.1 },
  { x: 501 / 1024, y: 200 / 1024, delay: 0.13, heightBoost: 1.18, seed: 7.4 },
  { x: 550 / 1024, y: 209 / 1024, delay: 0.17, heightBoost: 1.04, seed: 8.6 },
  { x: 590 / 1024, y: 205 / 1024, delay: 0.21, heightBoost: 0.98, seed: 9.8 },
  { x: 602 / 1024, y: 213 / 1024, delay: 0.19, heightBoost: 1.15, seed: 11.2 },
  { x: 623 / 1024, y: 206 / 1024, delay: 0.24, heightBoost: 0.94, seed: 12.5 },
  { x: 641 / 1024, y: 206 / 1024, delay: 0.27, heightBoost: 1.06, seed: 13.9 }
];

// Hàm nhiễu mượt đa tầng mô phỏng dòng khí đối lưu (curl-like turbulence) cho làn khói nến thật
function flowFieldX(x, y, t, seed) {
  return (
    Math.sin(y * 0.028 - t * 2.1 + seed) * 0.55 +
    Math.sin(y * 0.062 - t * 3.4 + seed * 1.7 + x * 0.015) * 0.28 +
    Math.cos(y * 0.014 - t * 1.15 + seed * 0.6) * 0.35
  );
}

export default function RealisticCandleCanvas({ phase }) {
  const canvasRef = useRef(null);
  const phaseRef = useRef(phase);
  const blownStartRef = useRef(null);

  useEffect(() => {
    phaseRef.current = phase;
    if (phase === 'blown' && blownStartRef.current === null) {
      blownStartRef.current = performance.now();
    } else if (phase === 'viewing') {
      blownStartRef.current = null;
    }
  }, [phase]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = null;
    let lastTime = performance.now();
    const startTime = lastTime;

    // Dữ liệu vật lý cho 11 sợi khói chính + 11 sợi phụ mảnh + các cuộn khói khuếch tán mềm
    const strands = CANDLE_WICKS.map((wick) => ({
      wick,
      points: [],
      emitAcc: 0
    }));
    const wisps = [];

    const resize = () => {
      // Dùng clientWidth/clientHeight (kích thước layout gốc không bị ảnh hưởng bởi CSS scale 0.88 -> 1 của Framer Motion)
      const W = canvas.clientWidth;
      const H = canvas.clientHeight;
      if (!W || !H) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(1, Math.round(W * dpr));
      const targetH = Math.max(1, Math.round(H * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const drawFrame = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const W = canvas.clientWidth;
      const H = canvas.clientHeight;
      if (!W || !H) {
        animId = requestAnimationFrame(drawFrame);
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(1, Math.round(W * dpr));
      const targetH = Math.max(1, Math.round(H * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const t = (now - startTime) / 1000;
      const currentPhase = phaseRef.current;

      ctx.clearRect(0, 0, W, H);

      // ============================================================
      // 1. GIAI ĐOẠN NẾN ĐANG CHÁY: Ánh lửa lung linh sống động thật
      // ============================================================
      if (currentPhase === 'viewing' || currentPhase === 'counting') {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // Ánh nến vàng ấm nhảy múa nhẹ lên lớp kem & dâu tây trên mặt bánh
        const globalFlicker =
          0.85 +
          Math.sin(t * 7.3) * 0.07 +
          Math.sin(t * 13.7) * 0.045 +
          Math.cos(t * 19.1) * 0.025;

        const cakeGlow = ctx.createRadialGradient(
          W * 0.50, H * 0.25, W * 0.02,
          W * 0.50, H * 0.30, W * 0.34
        );
        cakeGlow.addColorStop(0, `rgba(255, 198, 108, ${0.14 * globalFlicker})`);
        cakeGlow.addColorStop(0.5, `rgba(255, 155, 58, ${0.06 * globalFlicker})`);
        cakeGlow.addColorStop(1, 'rgba(255, 140, 40, 0)');
        ctx.fillStyle = cakeGlow;
        ctx.fillRect(0, 0, W, H);

        // Quầng lửa rung rinh riêng biệt tại từng ngọn nến trong số 11 cây nến
        CANDLE_WICKS.forEach((wick) => {
          const fx = wick.x * W;
          const fy = (wick.y - 0.025) * H;
          const flick =
            0.82 +
            Math.sin(t * 8.5 + wick.seed * 3.1) * 0.11 +
            Math.sin(t * 17.2 + wick.seed * 1.7) * 0.06;
          const swayX = Math.sin(t * 5.4 + wick.seed * 2.3) * (W * 0.0022);
          const radius = W * 0.048 * flick;

          const g = ctx.createRadialGradient(fx + swayX, fy, 0, fx + swayX, fy, radius);
          g.addColorStop(0, `rgba(255, 245, 200, ${0.26 * flick})`);
          g.addColorStop(0.35, `rgba(255, 180, 72, ${0.14 * flick})`);
          g.addColorStop(1, 'rgba(255, 120, 30, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(fx + swayX, fy, radius, 0, Math.PI * 2);
          ctx.fill();
        });

        ctx.restore();
      }

      // ============================================================
      // 2. GIAI ĐOẠN THỔI TẮT NẾN: Tàn đỏ tim nến + Khói uốn lượn vật lý
      // ============================================================
      if (currentPhase === 'blown' || currentPhase === 'waiting') {
        const blownElapsed = blownStartRef.current ? (now - blownStartRef.current) / 1000 : 0;

        // 2A. Đốm tàn lửa đỏ cam rực nhẹ rồi tắt dần ngay đầu mỗi tim nến (0s -> 1.45s)
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        CANDLE_WICKS.forEach((wick) => {
          const localAge = blownElapsed - wick.delay;
          if (localAge < 0 || localAge > 1.45) return;

          const ex = wick.x * W;
          const ey = wick.y * H;
          // Lóe nhẹ ngay khi lửa vừa tắt rồi dịu thành đỏ than và tắt hẳn
          const glow = Math.max(0, 1 - localAge / 1.45);
          const emberPulse = 0.85 + Math.sin(t * 22 + wick.seed) * 0.15;
          const intensity = Math.pow(glow, 1.4) * emberPulse;

          // Quầng tàn lửa ấm nhỏ quanh tim nến
          const emberHalo = ctx.createRadialGradient(ex, ey, 0, ex, ey, W * 0.018);
          emberHalo.addColorStop(0, `rgba(255, 195, 110, ${0.95 * intensity})`);
          emberHalo.addColorStop(0.28, `rgba(255, 92, 24, ${0.65 * intensity})`);
          emberHalo.addColorStop(1, 'rgba(220, 45, 10, 0)');
          ctx.fillStyle = emberHalo;
          ctx.beginPath();
          ctx.arc(ex, ey, W * 0.018, 0, Math.PI * 2);
          ctx.fill();

          // Chấm nhân tàn lửa đỏ cam sắc nét ngay đầu sợi bấc
          ctx.fillStyle = `rgba(255, 220, 165, ${0.9 * intensity})`;
          ctx.beginPath();
          ctx.arc(ex, ey, Math.max(1.2, W * 0.0026), 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();

        // 2B. Cập nhật vật lý dòng khói thực (từ luồng thẳng mảnh ở tim nến -> xoáy uốn lượn & tan mềm)
        // Khói bốc mạnh nhất trong 3.2 giây đầu sau khi thổi rồi mảnh dần tự nhiên
        strands.forEach((strand) => {
          const { wick, points } = strand;
          const localAge = blownElapsed - wick.delay;

          // Phát sinh các đốt của dải khói liên tục từ đúng đầu tim nến
          if (localAge >= 0 && localAge < 4.2) {
            strand.emitAcc += dt;
            const emitInterval = 0.032; // ~31 đốt/giây -> đường cong cực kỳ mịn
            while (strand.emitAcc >= emitInterval) {
              strand.emitAcc -= emitInterval;
              const emissionStrength =
                localAge < 0.35
                  ? localAge / 0.35
                  : Math.max(0, 1 - (localAge - 0.35) / 3.85);

              // Luồng hơi thổi ban đầu hơi đẩy khói nghiêng nhẹ sang phải rồi lắng xuống
              const initialBreathPush = Math.exp(-localAge * 2.2) * (W * 0.032);

              points.push({
                x: wick.x * W + (Math.random() - 0.5) * 0.8,
                y: wick.y * H - 1,
                vx: initialBreathPush + (Math.random() - 0.5) * 4,
                vy: -(H * (0.088 + Math.random() * 0.016)) * wick.heightBoost,
                age: 0,
                maxAge: 2.6 + Math.random() * 1.1,
                strength: emissionStrength,
                rise: 0
              });

              // Sinh thêm các vệt khói khuếch tán siêu mịn khi khói dâng cao
              if (Math.random() < 0.28 && emissionStrength > 0.2) {
                wisps.push({
                  x: wick.x * W,
                  y: wick.y * H - 4,
                  vx: initialBreathPush * 0.9 + (Math.random() - 0.5) * 10,
                  vy: -(H * (0.068 + Math.random() * 0.025)) * wick.heightBoost,
                  age: 0,
                  maxAge: 2.8 + Math.random() * 1.3,
                  size: W * (0.008 + Math.random() * 0.006),
                  seed: wick.seed + Math.random() * 5,
                  alpha: 0.085 * emissionStrength
                });
              }
            }
          }

          // Di chuyển từng đốt khói theo vật lý đối lưu nhiệt
          for (let i = points.length - 1; i >= 0; i--) {
            const p = points[i];
            p.age += dt;
            if (p.age >= p.maxAge || p.y < -H * 0.08) {
              points.splice(i, 1);
              continue;
            }

            p.rise += -p.vy * dt;
            // Dưới 18px đầu: dòng khói chảy tầng thẳng (laminar); lên cao hơn: bắt đầu uốn xoáy mềm mại (turbulent)
            const turbulenceFactor = Math.min(1, Math.max(0, (p.rise - H * 0.018) / (H * 0.095)));
            const curlX = flowFieldX(p.x, p.y, t, wick.seed) * (W * 0.085) * turbulenceFactor;
            // Gió nhẹ tự nhiên từ hơi thổi đẩy làn khói nghiêng duyên dáng sang phải
            const gentleDrift = W * 0.016 * turbulenceFactor;

            p.vx += (curlX + gentleDrift - p.vx) * Math.min(1, dt * 3.0);
            p.vy *= 1 - dt * 0.22; // Khói nguội dần khi lên cao nên bay chậm lại một chút

            p.x += p.vx * dt;
            p.y += p.vy * dt;
          }

          // Vẽ dải khói bằng đường cong bậc 2 mượt mà (2 lớp: lõi mảnh sắc + lớp sương ngoài mềm)
          if (points.length >= 3) {
            ctx.save();
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            for (let i = 1; i < points.length - 1; i++) {
              const p0 = points[i - 1];
              const p1 = points[i];
              const p2 = points[i + 1];

              const mx1 = (p0.x + p1.x) * 0.5;
              const my1 = (p0.y + p1.y) * 0.5;
              const mx2 = (p1.x + p2.x) * 0.5;
              const my2 = (p1.y + p2.y) * 0.5;

              const life = p1.age / p1.maxAge; // 0 (mới ra khỏi tim nến) -> 1 (tan dần trên cao)
              const fadeIn = Math.min(1, p1.age / 0.12);
              const fadeOut = Math.pow(Math.max(0, 1 - life), 1.45);
              const baseAlpha = fadeIn * fadeOut * p1.strength;
              if (baseAlpha <= 0.004) continue;

              // Độ dày tăng tự nhiên từ sợi mảnh 1.3px ở tim nến -> lan rộng mềm ở đỉnh
              const coreWidth = 1.2 + Math.pow(life, 1.35) * (W * 0.022);
              const outerWidth = 3.2 + Math.pow(life, 1.15) * (W * 0.062);

              // Tông màu khói thật: hơi ấm vàng ngà gần đầu nến nóng, lên cao chuyển sang trắng bạc hơi ánh xanh lam nhạt
              const r = Math.round(235 - life * 22);
              const g = Math.round(230 - life * 12);
              const b = Math.round(226 + life * 14);

              // Lớp sương khói khuếch tán bên ngoài
              ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(baseAlpha * 0.11).toFixed(4)})`;
              ctx.lineWidth = outerWidth;
              ctx.beginPath();
              ctx.moveTo(mx1, my1);
              ctx.quadraticCurveTo(p1.x, p1.y, mx2, my2);
              ctx.stroke();

              // Lớp sợi khói lụa lõi bên trong (tạo nét uốn lượn sống động cực kỳ chân thực!)
              ctx.strokeStyle = `rgba(248, 246, 244, ${(baseAlpha * 0.34).toFixed(4)})`;
              ctx.lineWidth = coreWidth;
              ctx.beginPath();
              ctx.moveTo(mx1, my1);
              ctx.quadraticCurveTo(p1.x, p1.y, mx2, my2);
              ctx.stroke();
            }

            ctx.restore();
          }
        });

        // 2C. Cập nhật & vẽ lớp sương khói xoáy siêu mềm hòa vào không gian tối phía trên
        for (let i = wisps.length - 1; i >= 0; i--) {
          const w = wisps[i];
          w.age += dt;
          if (w.age >= w.maxAge) {
            wisps.splice(i, 1);
            continue;
          }

          const life = w.age / w.maxAge;
          const turb = Math.min(1, life * 2.2);
          const curlX = flowFieldX(w.x, w.y, t, w.seed) * (W * 0.075) * turb;
          w.vx += (curlX + W * 0.015 * turb - w.vx) * Math.min(1, dt * 2.5);
          w.vy *= 1 - dt * 0.26;
          w.x += w.vx * dt;
          w.y += w.vy * dt;

          const curRadius = w.size * (1 + life * 4.4);
          const fade = Math.sin(Math.min(1, life) * Math.PI) * Math.pow(1 - life, 0.7);
          const a = w.alpha * fade;
          if (a <= 0.002) continue;

          const grad = ctx.createRadialGradient(w.x, w.y, 0, w.x, w.y, curRadius);
          grad.addColorStop(0, `rgba(232, 234, 240, ${a.toFixed(4)})`);
          grad.addColorStop(0.45, `rgba(220, 224, 232, ${(a * 0.45).toFixed(4)})`);
          grad.addColorStop(1, 'rgba(210, 215, 225, 0)');

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(w.x, w.y, curRadius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      animId = requestAnimationFrame(drawFrame);
    };

    animId = requestAnimationFrame(drawFrame);

    return () => {
      if (animId) cancelAnimationFrame(animId);
      observer.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-20"
    />
  );
}
