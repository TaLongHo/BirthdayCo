// Web Audio API Synthesizer cao cấp cho bài hát "Happy Birthday To You"
// Âm sắc: Piano Acoustic Ấm Áp + Chuông Celesta Trong Trẻo + Hòa Âm Đệm Tay Trái + Vang Phòng Dịu Êm
// Đảm bảo tuyệt đối KHÔNG BAO GIỜ bị lồng nhạc (Single Audio Instance Guaranteed)

let audioCtx = null;
let isPlaying = false;
let currentTimeoutIds = [];
let firstVerseStartTimeMs = null;

// Tần số các nốt nhạc (Hz) từ quãng trầm đến quãng cao trong trẻo
const NOTES = {
  F2: 87.31,
  G2: 98.00,
  A2: 110.00,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.00,
  A3: 220.00,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.00,
  A4: 440.00,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99
};

const TEMPO = 115; // BPM từ tốn, rạng rỡ
const QUARTER_NOTE_DURATION = 60 / TEMPO;
const INITIAL_START_OFFSET = 0.1; // Giây đệm khởi động AudioContext
const LOOP_PAUSE_SECONDS = 2.4; // Khoảng nghỉ êm ái sau khi hết 1 bài để khớp trọn khoảnh khắc thổi nến & khói bay

// Giai điệu chính (Giữ nguyên 100% cấu trúc nhịp để khớp tuyệt đối với đếm ngược thổi nến)
const MELODY = [
  // Câu 1: Happy birthday to you (6.0 phách)
  { note: 'G4', duration: 0.75, velocity: 0.85 },
  { note: 'G4', duration: 0.25, velocity: 0.80 },
  { note: 'A4', duration: 1.0,  velocity: 0.95 },
  { note: 'G4', duration: 1.0,  velocity: 0.90 },
  { note: 'C5', duration: 1.0,  velocity: 1.00 },
  { note: 'B4', duration: 2.0,  velocity: 0.95 },

  // Câu 2: Happy birthday to you (6.0 phách)
  { note: 'G4', duration: 0.75, velocity: 0.85 },
  { note: 'G4', duration: 0.25, velocity: 0.80 },
  { note: 'A4', duration: 1.0,  velocity: 0.95 },
  { note: 'G4', duration: 1.0,  velocity: 0.90 },
  { note: 'D5', duration: 1.0,  velocity: 1.00 },
  { note: 'C5', duration: 2.0,  velocity: 0.98 },

  // Câu 3: Happy birthday dear Huyen Tran (7.0 phách)
  { note: 'G4', duration: 0.75, velocity: 0.88 },
  { note: 'G4', duration: 0.25, velocity: 0.82 },
  { note: 'G5', duration: 1.0,  velocity: 1.05 },
  { note: 'E5', duration: 1.0,  velocity: 0.98 },
  { note: 'C5', duration: 1.0,  velocity: 0.94 },
  { note: 'B4', duration: 1.0,  velocity: 0.90 },
  { note: 'A4', duration: 2.0,  velocity: 0.96 },

  // Câu 4 (đoạn kết bài): Happy birthday to you (6.5 phách)
  { note: 'F5', duration: 0.75, velocity: 0.92 },
  { note: 'F5', duration: 0.25, velocity: 0.88 },
  { note: 'E5', duration: 1.0,  velocity: 0.98 },
  { note: 'C5', duration: 1.0,  velocity: 0.95 },
  { note: 'D5', duration: 1.0,  velocity: 1.00 },
  { note: 'C5', duration: 2.5,  velocity: 1.05 }
];

// Hòa âm rải piano ấm áp tay trái (C Major vui tươi, ấm cúng, lãng mạn)
const CHORD_ACCOMPANIMENT = [
  // Câu 1
  { beat: 1.0,  notes: ['C3', 'G3', 'E4'],            duration: 3.0, strum: 0.045, gain: 0.11 },
  { beat: 4.0,  notes: ['G2', 'D3', 'G3', 'B3'],      duration: 2.2, strum: 0.045, gain: 0.11 },
  // Câu 2
  { beat: 7.0,  notes: ['G2', 'D3', 'F3', 'B3'],      duration: 3.0, strum: 0.045, gain: 0.11 },
  { beat: 10.0, notes: ['C3', 'G3', 'C4', 'E4'],      duration: 2.2, strum: 0.045, gain: 0.12 },
  // Câu 3 (cao trào ấm áp & dâng tràn hạnh phúc)
  { beat: 13.0, notes: ['C3', 'G3', 'C4', 'E4'],      duration: 3.0, strum: 0.04,  gain: 0.12 },
  { beat: 16.0, notes: ['E3', 'B3', 'D4'],            duration: 1.1, strum: 0.035, gain: 0.09 },
  { beat: 17.0, notes: ['F2', 'C3', 'F3', 'A3'],      duration: 2.6, strum: 0.05,  gain: 0.125 },
  // Câu 4 (kết bài rực rỡ, ngọt ngào)
  { beat: 20.0, notes: ['G2', 'C3', 'E3', 'G3'],      duration: 2.0, strum: 0.04,  gain: 0.115 },
  { beat: 22.0, notes: ['G2', 'D3', 'F3', 'B3'],      duration: 1.1, strum: 0.035, gain: 0.11 },
  { beat: 23.0, notes: ['C3', 'G3', 'C4', 'E4', 'G4'], duration: 3.2, strum: 0.065, gain: 0.13 }
];

// Tính toán chuẩn xác từng mili-giây các mốc của giai điệu để đồng bộ đếm ngược & thổi nến
const BEATS_BEFORE_FINAL_PHRASE = MELODY.slice(0, 19).reduce((sum, n) => sum + n.duration, 0); // 19.0 phách
const FINAL_PHRASE_BEATS = MELODY.slice(19).reduce((sum, n) => sum + n.duration, 0); // 6.5 phách

export const MELODY_TIMING = {
  // Thời điểm bắt đầu câu kết "Happy birthday to you" (~10.01s kể từ lúc nhạc vang lên)
  finalPhraseStartMs: Math.round((INITIAL_START_OFFSET + BEATS_BEFORE_FINAL_PHRASE * QUARTER_NOTE_DURATION) * 1000),
  // Thời lượng trọn vẹn câu kết "Happy birthday to you" (~3.39s)
  finalPhraseDurationMs: Math.round(FINAL_PHRASE_BEATS * QUARTER_NOTE_DURATION * 1000),
  // Tổng thời lượng đếm ngược 3 - 2 - 1 (chậm hơn thêm ~0.5s so với câu kết để dễ nhìn & trọn cảm xúc: ~3.91s)
  countdownTotalMs: Math.round(FINAL_PHRASE_BEATS * QUARTER_NOTE_DURATION * 1000) + 520,
  // Mỗi nhịp đếm ngược (~1.30s/số)
  countdownStepMs: Math.round((FINAL_PHRASE_BEATS * QUARTER_NOTE_DURATION * 1000 + 520) / 3)
};

export function getMelodyStartTimeMs() {
  return firstVerseStartTimeMs;
}

// Mở khóa AudioContext đồng bộ ngay trong sự kiện chạm tay (bắt buộc để iPhone / Safari / Messenger / Zalo phát nhạc mượt!)
export function unlockAudioContext() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    if (!audioCtx || audioCtx.state === 'closed') {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    // Phát 1 xung im lặng siêu nhỏ để đánh thức bộ âm thanh trên iOS
    const buffer = audioCtx.createBuffer(1, 1, 22050);
    const source = audioCtx.createBufferSource();
    source.buffer = buffer;
    source.connect(audioCtx.destination);
    source.start(0);
  } catch (err) {
    // Ignore audio unlock errors
  }
}

// Hiệu ứng âm thanh tiếng thổi nến nhẹ nhàng, chân thực ("phùuuu...")
export function playCandleBlowSound() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = (audioCtx && audioCtx.state !== 'closed') ? audioCtx : new AudioContextClass();
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const duration = 0.72;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);

    // Tạo nhiễu hồng mềm (pink-ish noise) nghe giống luồng hơi thổi tự nhiên
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = (b0 + b1 + b2 + white * 0.08) * 1.6;
    }

    const source = ctx.createBufferSource();
    source.buffer = noiseBuffer;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.Q.value = 1.4;
    const now = ctx.currentTime;
    bandpass.frequency.setValueAtTime(520, now);
    bandpass.frequency.exponentialRampToValueAtTime(760, now + 0.14);
    bandpass.frequency.exponentialRampToValueAtTime(240, now + duration);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 1400;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.11);
    gain.gain.exponentialRampToValueAtTime(0.09, now + 0.34);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    source.connect(bandpass);
    bandpass.connect(lowpass);
    lowpass.connect(gain);
    gain.connect(ctx.destination);

    source.start(now);
    source.stop(now + duration + 0.05);
  } catch (err) {
    // Ignore optional sound effect errors
  }
}

// Chuỗi hợp âm đàn hạc & chuông pha lê rực rỡ khi thả đèn ước nguyện bay lên trời
export function playWishGrantedChime() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = (audioCtx && audioCtx.state !== 'closed') ? audioCtx : new AudioContextClass();
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const bus = createMasterBus(ctx);
    // Rải nốt Cmaj9 lung linh đi lên (C5 - E5 - G5 - B5 - D6 - E6 - G6) đầy hạnh phúc & nhiệm màu
    const sparkleFreqs = [523.25, 659.25, 783.99, 987.77, 1174.66, 1318.51, 1567.98];
    const now = ctx.currentTime + 0.04;

    sparkleFreqs.forEach((freq, i) => {
      const t = now + i * 0.095;
      const dur = 1.6 + i * 0.14;
      const gain = ctx.createGain();
      const peak = 0.11 - i * 0.008;

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(Math.max(0.04, peak), t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      gain.connect(bus);

      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      osc.connect(gain);

      const shimmer = ctx.createOscillator();
      const shimmerGain = ctx.createGain();
      shimmer.type = 'triangle';
      shimmer.frequency.setValueAtTime(freq * 2, t);
      shimmerGain.gain.setValueAtTime(0.18, t);
      shimmerGain.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.5);
      shimmer.connect(shimmerGain);
      shimmerGain.connect(gain);

      osc.start(t);
      osc.stop(t + dur + 0.05);
      shimmer.start(t);
      shimmer.stop(t + dur + 0.05);
    });
  } catch (err) {
    // Ignore optional sound effect errors
  }
}

// Tạo bộ vang phòng hòa nhạc ấm áp (Soft Stereo Reverb Impulse Response)
function createWarmReverb(context) {
  const sampleRate = context.sampleRate;
  const length = Math.floor(sampleRate * 2.1); // Đuôi vang 2.1s êm dịu
  const impulse = context.createBuffer(2, length, sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const channelData = impulse.getChannelData(ch);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const t = i / length;
      const decay = Math.pow(1 - t, 2.8);
      const white = Math.random() * 2 - 1;
      // Lọc trầm nhẹ trên đuôi vang để âm vang ấm mịn như phòng gỗ, không bị chói gắt
      lastOut = (lastOut + 0.22 * white) / 1.22;
      channelData[i] = lastOut * decay * 0.65;
    }
  }

  const convolver = context.createConvolver();
  convolver.buffer = impulse;
  return convolver;
}

// Tạo chuỗi Master Bus: Warm EQ -> Dry/Wet Reverb -> Soft Limiter -> Loa
function createMasterBus(context) {
  const input = context.createGain();
  input.gain.value = 0.92;

  // Tăng độ ấm nhẹ vùng trung trầm (220Hz) & làm mượt dải cao (> 5800Hz)
  const warmShelf = context.createBiquadFilter();
  warmShelf.type = 'lowshelf';
  warmShelf.frequency.value = 230;
  warmShelf.gain.value = 3.0;

  const silkyHigh = context.createBiquadFilter();
  silkyHigh.type = 'lowpass';
  silkyHigh.frequency.value = 5800;
  silkyHigh.Q.value = 0.6;

  // Bộ nén nhẹ chống rè khi hợp âm ngân đồng thời
  const compressor = context.createDynamicsCompressor();
  compressor.threshold.value = -14;
  compressor.knee.value = 18;
  compressor.ratio.value = 3;
  compressor.attack.value = 0.01;
  compressor.release.value = 0.2;

  const dryGain = context.createGain();
  dryGain.gain.value = 0.78;

  const wetGain = context.createGain();
  wetGain.gain.value = 0.34;

  const reverb = createWarmReverb(context);

  input.connect(warmShelf);
  warmShelf.connect(silkyHigh);

  silkyHigh.connect(dryGain);
  silkyHigh.connect(reverb);
  reverb.connect(wetGain);

  dryGain.connect(compressor);
  wetGain.connect(compressor);
  compressor.connect(context.destination);

  return input;
}

// Tiếng Piano Acoustic + Celesta Trong Trẻo cho giai điệu chính
function playMelodyNote(context, destination, freq, startTime, duration, velocity = 1.0) {
  if (!freq || !context || context.state === 'closed') return;

  try {
    const noteGain = context.createGain();
    const peak = 0.24 * velocity;
    const releaseEnd = startTime + Math.max(duration * 1.65, 0.75);

    // Đường bao piano mềm mại, nảy nhẹ khi nhấn phím rồi ngân ấm
    noteGain.gain.setValueAtTime(0.0001, startTime);
    noteGain.gain.linearRampToValueAtTime(peak, startTime + 0.014);
    noteGain.gain.exponentialRampToValueAtTime(peak * 0.52, startTime + Math.min(duration * 0.45, 0.28));
    noteGain.gain.exponentialRampToValueAtTime(0.0001, releaseEnd);
    noteGain.connect(destination);

    // 1. Thân âm Piano ấm áp (Fundamental sine + triangle mềm)
    const bodySine = context.createOscillator();
    const bodySineGain = context.createGain();
    bodySine.type = 'sine';
    bodySine.frequency.setValueAtTime(freq, startTime);
    bodySineGain.gain.value = 0.72;
    bodySine.connect(bodySineGain);
    bodySineGain.connect(noteGain);

    const bodyTri = context.createOscillator();
    const bodyTriGain = context.createGain();
    bodyTri.type = 'triangle';
    bodyTri.frequency.setValueAtTime(freq, startTime);
    bodyTri.detune.setValueAtTime(1.5, startTime); // Detune siêu nhẹ tạo cảm giác đàn thật tự nhiên
    bodyTriGain.gain.setValueAtTime(0.28, startTime);
    bodyTriGain.gain.exponentialRampToValueAtTime(0.06, startTime + duration * 0.9);
    bodyTri.connect(bodyTriGain);
    bodyTriGain.connect(noteGain);

    // 2. Họa âm bậc 2 tạo độ đầy & sang trọng
    const harm2 = context.createOscillator();
    const harm2Gain = context.createGain();
    harm2.type = 'sine';
    harm2.frequency.setValueAtTime(freq * 2, startTime);
    harm2.detune.setValueAtTime(-1.2, startTime);
    harm2Gain.gain.setValueAtTime(0.22, startTime);
    harm2Gain.gain.exponentialRampToValueAtTime(0.001, startTime + Math.max(duration * 0.95, 0.45));
    harm2.connect(harm2Gain);
    harm2Gain.connect(noteGain);

    // 3. Điểm xuyết Celesta / Hộp nhạc pha lê (bậc 3 & 4 siêu nhẹ) tạo cảm giác trong trẻo, hạnh phúc
    const sparkle = context.createOscillator();
    const sparkleGain = context.createGain();
    sparkle.type = 'sine';
    sparkle.frequency.setValueAtTime(freq * 3, startTime);
    sparkleGain.gain.setValueAtTime(0.065, startTime);
    sparkleGain.gain.exponentialRampToValueAtTime(0.0001, startTime + Math.min(duration * 0.55, 0.4));
    sparkle.connect(sparkleGain);
    sparkleGain.connect(noteGain);

    [bodySine, bodyTri, harm2, sparkle].forEach((osc) => {
      osc.start(startTime);
      osc.stop(releaseEnd + 0.05);
    });
  } catch (err) {
    // Ignore audio node errors during teardown
  }
}

// Tiếng đệm Piano rải hợp âm êm dịu tay trái (làm nền ấm cúng, không lấn giai điệu)
function playChordNote(context, destination, freq, startTime, duration, level = 0.11) {
  if (!freq || !context || context.state === 'closed') return;

  try {
    const chordGain = context.createGain();
    const releaseEnd = startTime + Math.max(duration * 1.45, 1.0);

    chordGain.gain.setValueAtTime(0.0001, startTime);
    chordGain.gain.linearRampToValueAtTime(level, startTime + 0.03);
    chordGain.gain.exponentialRampToValueAtTime(level * 0.48, startTime + duration * 0.4);
    chordGain.gain.exponentialRampToValueAtTime(0.0001, releaseEnd);

    // Lọc mềm để hợp âm nền ấm áp, nhường độ sáng trong trẻo cho giai điệu chính
    const lp = context.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1600, startTime);
    lp.frequency.exponentialRampToValueAtTime(650, releaseEnd);

    chordGain.connect(lp);
    lp.connect(destination);

    const osc1 = context.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc1.connect(chordGain);

    const osc2 = context.createOscillator();
    const osc2Gain = context.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, startTime);
    osc2Gain.gain.value = 0.16;
    osc2.connect(osc2Gain);
    osc2Gain.connect(chordGain);

    osc1.start(startTime);
    osc1.stop(releaseEnd + 0.05);
    osc2.start(startTime);
    osc2.stop(releaseEnd + 0.05);
  } catch (err) {
    // Ignore audio node errors during teardown
  }
}

export function stopHappyBirthdayMelody(keepContextOpen = false) {
  isPlaying = false;
  firstVerseStartTimeMs = null;
  currentTimeoutIds.forEach(id => clearTimeout(id));
  currentTimeoutIds = [];

  if (!keepContextOpen && audioCtx) {
    try {
      if (audioCtx.state !== 'closed') {
        audioCtx.close();
      }
    } catch (e) {
      // Ignore
    }
    audioCtx = null;
  }
}

export function playHappyBirthdayMelody() {
  // DỪNG NHẠC CŨ NHƯNG GIỮ LẠI AudioContext ĐÃ MỞ KHÓA TRÊN iOS/MOBILE (ĐẢM BẢO KHÔNG LỒNG NHẠC & PHÁT ĐƯỢC 100% TRÊN iPHONE)
  stopHappyBirthdayMelody(true);

  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    if (!audioCtx || audioCtx.state === 'closed') {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    const masterBus = createMasterBus(audioCtx);
    isPlaying = true;
    let isFirstVerse = true;

    const playLoop = () => {
      if (!isPlaying || !audioCtx || audioCtx.state === 'closed') return;

      if (isFirstVerse) {
        firstVerseStartTimeMs = performance.now();
        isFirstVerse = false;
      }

      const verseStart = audioCtx.currentTime + INITIAL_START_OFFSET;

      // 1. Lên lịch giai điệu chính (Warm Acoustic Piano + Crystal Celesta)
      let noteTime = verseStart;
      MELODY.forEach(({ note, duration, velocity }) => {
        const freq = NOTES[note];
        const durSeconds = duration * QUARTER_NOTE_DURATION;
        playMelodyNote(audioCtx, masterBus, freq, noteTime, durSeconds, velocity);
        noteTime += durSeconds;
      });

      // 2. Lên lịch hợp âm rải tay trái ấm áp, hạnh phúc theo đúng nhịp bài hát
      CHORD_ACCOMPANIMENT.forEach(({ beat, notes, duration, strum, gain }) => {
        const chordStart = verseStart + beat * QUARTER_NOTE_DURATION;
        const durSeconds = duration * QUARTER_NOTE_DURATION;
        const perNoteGain = gain / Math.sqrt(notes.length);

        notes.forEach((n, idx) => {
          const freq = NOTES[n];
          playChordNote(audioCtx, masterBus, freq, chordStart + idx * strum, durSeconds, perNoteGain);
        });
      });

      // Nghỉ nhẹ 1.5s sau khi hết 1 bài để nốt cuối ngân mượt và khớp khoảnh khắc thổi nến
      const totalTimeMs = (noteTime + LOOP_PAUSE_SECONDS - audioCtx.currentTime) * 1000;

      const timerId = setTimeout(() => {
        if (isPlaying) {
          playLoop();
        }
      }, totalTimeMs);

      currentTimeoutIds.push(timerId);
    };

    playLoop();
  } catch (err) {
    console.warn("Audio Context Init Warning:", err);
  }
}
