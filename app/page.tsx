"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

type ToyStyle = "realistic" | "traditional" | "paper";

type SoundProfile = {
  tone: number;
  body: number;
  pace: number;
  volume: number;
};

type SoundProfileKey = keyof SoundProfile;

type Stats = {
  online: number;
  total: number;
  wahs: number;
  mine: number;
};

const styles: Array<{ id: ToyStyle; label: string; detail: string }> = [
  { id: "realistic", label: "仿真", detail: "青竹" },
  { id: "traditional", label: "传统", detail: "朱漆" },
  { id: "paper", label: "纸艺", detail: "剪纸" },
];

const defaultSoundProfile: SoundProfile = {
  tone: 50,
  body: 50,
  pace: 50,
  volume: 50,
};

const soundControls: Array<{
  key: SoundProfileKey;
  label: string;
  low: string;
  high: string;
}> = [
  { key: "tone", label: "音色", low: "低沉", high: "清亮" },
  { key: "body", label: "厚度", low: "轻盈", high: "浑厚" },
  { key: "pace", label: "节奏", low: "舒缓", high: "热烈" },
  { key: "volume", label: "响度", low: "轻柔", high: "响亮" },
];

const soundProfileStorageKey = "zhuzhiliao-sound-profile-v2";

function mapToneToShift(tone: number) {
  const position = (tone - 50) / 50;
  return position <= 0 ? -1 + position * 0.5 : -1 + position * 2;
}

function loadSoundProfile(): SoundProfile {
  if (typeof window === "undefined") return defaultSoundProfile;
  try {
    const stored = window.localStorage.getItem(soundProfileStorageKey);
    if (!stored) return defaultSoundProfile;
    const parsed = JSON.parse(stored) as Partial<SoundProfile>;
    return Object.fromEntries(
      Object.keys(defaultSoundProfile).map((key) => {
        const profileKey = key as SoundProfileKey;
        const value = Number(parsed[profileKey]);
        return [
          profileKey,
          Number.isFinite(value)
            ? Math.max(0, Math.min(100, value))
            : defaultSoundProfile[profileKey],
        ];
      }),
    ) as SoundProfile;
  } catch {
    return defaultSoundProfile;
  }
}

function describeSoundValue(key: SoundProfileKey, value: number) {
  const descriptions: Record<SoundProfileKey, [string, string, string]> = {
    tone: ["低沉", "温润", "清亮"],
    body: ["轻盈", "自然", "浑厚"],
    pace: ["舒缓", "鲜活", "热烈"],
    volume: ["轻柔", "适中", "响亮"],
  };
  return descriptions[key][value < 34 ? 0 : value < 67 ? 1 : 2];
}

function SoundControl({
  control,
  value,
  onChange,
}: {
  control: (typeof soundControls)[number];
  value: number;
  onChange: (key: SoundProfileKey, value: number) => void;
}) {
  const valueText = describeSoundValue(control.key, value);
  const inputId = `sound-${control.key}`;
  return (
    <div className="sound-control">
      <label htmlFor={inputId}>
        <span>{control.label}</span>
        <output htmlFor={inputId}>{valueText}</output>
      </label>
      <input
        id={inputId}
        type="range"
        min="0"
        max="100"
        step="1"
        value={value}
        aria-valuetext={valueText}
        onChange={(event) => onChange(control.key, Number(event.currentTarget.value))}
      />
      <span className="sound-control-scale" aria-hidden="true">
        <span>{control.low}</span>
        <span>{control.high}</span>
      </span>
    </div>
  );
}

function ThemeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3.5c-3.2 0-5.8 2.25-5.8 5.05 0 1.67.93 2.8 2.18 3.83.9.74 1.47 1.3 1.47 2.17 0 .78-.43 1.33-1.02 2.08-.47.6-.28 1.48.42 1.8 1.05.5 2.13.75 3.25.75 4.6 0 8.3-3.12 8.3-7.53C20.8 6.62 16.9 3.5 12 3.5Z" />
      <circle cx="8.7" cy="8.2" r="1" />
      <circle cx="12.2" cy="6.8" r="1" />
      <circle cx="15.6" cy="8.2" r="1" />
    </svg>
  );
}

function SoundIcon({ enabled }: { enabled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 9.5v5h3.4l4.1 3.3V6.2L7.4 9.5H4Z" />
      {enabled ? (
        <>
          <path d="M15 9.2c1.2 1.45 1.2 4.15 0 5.6" />
          <path d="M18 6.8c2.7 2.7 2.7 7.7 0 10.4" />
        </>
      ) : (
        <path d="m15.5 9 5 6m0-6-5 6" />
      )}
    </svg>
  );
}

function TuneIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7h10M18 7h2M4 17h2M10 17h10M8 14v6M16 4v6" />
      <circle cx="16" cy="7" r="2" />
      <circle cx="8" cy="17" r="2" />
    </svg>
  );
}

function MotionIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="7.5" y="4" width="9" height="16" rx="2.2" />
      <path d="M3.8 8.5c-1.05 2.2-1.05 4.8 0 7M20.2 8.5c1.05 2.2 1.05 4.8 0 7M10.5 17h3" />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="18" cy="5" r="2.2" />
      <circle cx="6" cy="12" r="2.2" />
      <circle cx="18" cy="19" r="2.2" />
      <path d="m8 11 7.8-4.6M8 13l7.8 4.6" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

const SHARE_URL = "https://zhuzhiliao.szlk.uk";

function loadImage(source: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = source;
  });
}

async function createShareCard(style: ToyStyle) {
  const { toDataURL } = await import("qrcode");
  const qrSource = await toDataURL(SHARE_URL, {
    width: 280,
    margin: 1,
    color: { dark: "#252218", light: "#fffaf0" },
  });
  const qr = await loadImage(qrSource);
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1440;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("无法生成分享卡");

  const palette = {
    realistic: { body: "#667b49", wing: "#e6d397", accent: "#b52d22" },
    traditional: { body: "#ca8141", wing: "#e4c57d", accent: "#a92b21" },
    paper: { body: "#d74636", wing: "#e95847", accent: "#8f1e18" },
  }[style];
  const background = context.createLinearGradient(0, 0, 1080, 1440);
  background.addColorStop(0, "#f9edc3");
  background.addColorStop(0.55, "#f0cf7d");
  background.addColorStop(1, "#dca54d");
  context.fillStyle = background;
  context.fillRect(0, 0, 1080, 1440);
  context.fillStyle = "rgba(255, 250, 218, 0.44)";
  context.beginPath();
  context.arc(800, 360, 245, 0, Math.PI * 2);
  context.fill();

  context.textAlign = "center";
  context.fillStyle = "#2b2619";
  context.font = '900 94px "ZhuZhi Serif", serif';
  context.fillText("千万以内", 540, 180);
  context.fillStyle = palette.accent;
  context.font = '900 66px "ZhuZhi Serif", serif';
  context.fillText("最好玩的竹知了", 540, 270);
  context.fillStyle = "#62553a";
  context.font = '700 32px "ZhuZhi Sans", sans-serif';
  context.fillText("按住屏幕，听见夏天", 540, 330);

  context.save();
  context.translate(540, 650);
  context.rotate(-0.1);
  context.strokeStyle = "#b4372b";
  context.lineWidth = 9;
  context.setLineDash([18, 12]);
  context.beginPath();
  context.moveTo(0, -300);
  context.lineTo(0, -80);
  context.stroke();
  context.setLineDash([]);
  context.fillStyle = palette.wing;
  context.strokeStyle = "rgba(88, 66, 25, 0.38)";
  context.lineWidth = 4;
  for (const direction of [-1, 1]) {
    context.save();
    context.translate(-75, direction * 58);
    context.rotate(direction * 0.24);
    context.beginPath();
    context.ellipse(-78, 0, 150, 62, 0, 0, Math.PI * 2);
    context.fill();
    context.stroke();
    context.restore();
  }
  context.fillStyle = palette.body;
  context.beginPath();
  context.roundRect(-130, -58, 300, 116, 58);
  context.fill();
  context.stroke();
  context.fillStyle = palette.accent;
  context.fillRect(88, -56, 50, 112);
  context.fillStyle = "#171812";
  context.beginPath();
  context.arc(112, -62, 15, 0, Math.PI * 2);
  context.arc(112, 62, 15, 0, Math.PI * 2);
  context.fill();
  context.restore();

  context.fillStyle = "rgba(255, 250, 232, 0.9)";
  context.beginPath();
  context.roundRect(315, 875, 450, 430, 52);
  context.fill();
  context.drawImage(qr, 400, 920, 280, 280);
  context.fillStyle = "#332d20";
  context.font = '700 31px "ZhuZhi Sans", sans-serif';
  context.fillText("扫码一起转竹知了", 540, 1255);
  context.fillStyle = "#786b50";
  context.font = '400 24px "ZhuZhi Sans", sans-serif';
  context.fillText("zhuzhiliao.szlk.uk", 540, 1295);
  return canvas.toDataURL("image/png");
}

function visitorId() {
  const key = "zhuzhiliao-visitor";
  const current = window.localStorage.getItem(key);
  if (current) return current;

  const next = crypto.randomUUID();
  window.localStorage.setItem(key, next);
  return next;
}

function unlockAudioContext(context: AudioContext) {
  if (context.state === "closed") return;

  const buffer = context.createBuffer(1, 1, context.sampleRate);
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.connect(context.destination);
  source.start(0);
  source.addEventListener("ended", () => source.disconnect(), { once: true });

  if (context.state !== "running") {
    void context.resume().catch(() => {
      // A later user gesture will retry if the embedded browser interrupts audio.
    });
  }
}

function smoothStep(value: number) {
  const clamped = Math.max(0, Math.min(1, value));
  return clamped * clamped * (3 - 2 * clamped);
}

const wahGroove = [
  { rate: 1, accent: 1.04 },
  { rate: 0.985, accent: 0.97 },
  { rate: 1.015, accent: 1.08 },
  { rate: 1, accent: 1 },
] as const;

export default function Home() {
  const [toyStyle, setToyStyle] = useState<ToyStyle>("realistic");
  const [stats, setStats] = useState<Stats>({ online: 1, total: 1, wahs: 0, mine: 0 });
  const [motionState, setMotionState] = useState<"idle" | "ready" | "denied">(
    "idle",
  );
  const [soundOn, setSoundOn] = useState(true);
  const [soundPanelOpen, setSoundPanelOpen] = useState(false);
  const [soundProfile, setSoundProfile] = useState<SoundProfile>(loadSoundProfile);
  const [status, setStatus] = useState("按住屏幕 · 转起来");
  const [shareCard, setShareCard] = useState<string | null>(null);
  const [shareBusy, setShareBusy] = useState(false);
  const [critBurst, setCritBurst] = useState(0);

  const orbitRef = useRef<HTMLDivElement>(null);
  const toyStageRef = useRef<HTMLButtonElement>(null);
  const pivotRef = useRef<HTMLSpanElement>(null);
  const cicadaRef = useRef<HTMLSpanElement>(null);
  const cordBaseRef = useRef<SVGPathElement>(null);
  const cordStripeRef = useRef<SVGPathElement>(null);
  const wahLayerRef = useRef<HTMLSpanElement>(null);
  const pressedRef = useRef(false);
  const angleRef = useRef(72);
  const speedRef = useRef(0);
  const cordSagRef = useRef(20);
  const wingSpreadRef = useRef(0);
  const reducedMotionRef = useRef(false);
  const frameRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number | null>(null);
  const lastStatusRef = useRef(0);
  const lastVibrateRef = useRef(0);
  const wahAccumulatorRef = useRef(0);
  const pendingWahsRef = useRef(0);
  const sessionWahsRef = useRef(0);
  const soundProfileRef = useRef<SoundProfile>(soundProfile);
  const soundPanelCloseRef = useRef<HTMLButtonElement>(null);
  const audioRhythmRef = useRef({
    phase: 0.08,
    beat: 0,
  });
  const motionEnabledRef = useRef(false);
  const motionStartingRef = useRef(false);
  const motionCleanupRef = useRef<(() => void) | null>(null);
  const audioRef = useRef<{
    context: AudioContext;
    slipOscillator: OscillatorNode;
    frictionNoise: AudioBufferSourceNode;
    slipShaper: WaveShaperNode;
    slipBrightness: BiquadFilterNode;
    membraneMode: BiquadFilterNode;
    vowelF1: BiquadFilterNode;
    vowelF2: BiquadFilterNode;
    cavityMode: BiquadFilterNode;
    airMode: BiquadFilterNode;
    frictionBand: BiquadFilterNode;
    dryFrictionGain: GainNode;
    membraneGain: GainNode;
    vowelF1Gain: GainNode;
    vowelF2Gain: GainNode;
    cavityGain: GainNode;
    airModeGain: GainNode;
    frictionNoiseGain: GainNode;
    gain: GainNode;
    safetyHighpass: BiquadFilterNode;
    safetyLowpass: BiquadFilterNode;
    compressor: DynamicsCompressorNode;
  } | null>(null);
  const soundOnRef = useRef(true);

  useEffect(() => {
    soundOnRef.current = soundOn;
    if (!soundOn && audioRef.current) {
      audioRef.current.gain.gain.setTargetAtTime(
        0,
        audioRef.current.context.currentTime,
        0.04,
      );
    }
  }, [soundOn]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      reducedMotionRef.current = media.matches;
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(
    () => () => {
      motionCleanupRef.current?.();
      motionCleanupRef.current = null;
    },
    [],
  );

  useEffect(() => {
    if (!shareCard) return;
    const previousOverflow = document.body.style.overflow;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShareCard(null);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [shareCard]);

  useEffect(() => {
    if (!soundPanelOpen) return;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSoundPanelOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    soundPanelCloseRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [soundPanelOpen]);

  const updateSoundProfile = useCallback((key: SoundProfileKey, value: number) => {
    setSoundProfile((current) => {
      const next = { ...current, [key]: value };
      soundProfileRef.current = next;
      try {
        window.localStorage.setItem(soundProfileStorageKey, JSON.stringify(next));
      } catch {
        // Private browsing can deny storage while sound customization still works.
      }
      return next;
    });
  }, []);

  const resetSoundProfile = useCallback(() => {
    const next = { ...defaultSoundProfile };
    soundProfileRef.current = next;
    setSoundProfile(next);
    try {
      window.localStorage.removeItem(soundProfileStorageKey);
    } catch {
      // The in-memory reset still applies when storage is unavailable.
    }
  }, []);

  const ensureAudio = useCallback(() => {
    if (!soundOnRef.current) return;
    let created = false;
    if (!audioRef.current) {
      const AudioContextClass =
        window.AudioContext ??
        (window as typeof window & { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioContextClass) return;

      const context = new AudioContextClass();
      const slipOscillator = context.createOscillator();
      const frictionNoise = context.createBufferSource();
      const slipShaper = context.createWaveShaper();
      const slipBrightness = context.createBiquadFilter();
      const membraneMode = context.createBiquadFilter();
      const vowelF1 = context.createBiquadFilter();
      const vowelF2 = context.createBiquadFilter();
      const cavityMode = context.createBiquadFilter();
      const airMode = context.createBiquadFilter();
      const frictionBand = context.createBiquadFilter();
      const dryFrictionGain = context.createGain();
      const membraneGain = context.createGain();
      const vowelF1Gain = context.createGain();
      const vowelF2Gain = context.createGain();
      const cavityGain = context.createGain();
      const airModeGain = context.createGain();
      const frictionNoiseGain = context.createGain();
      const gain = context.createGain();
      const safetyHighpass = context.createBiquadFilter();
      const safetyLowpass = context.createBiquadFilter();
      const compressor = context.createDynamicsCompressor();
      slipOscillator.type = "sawtooth";
      slipOscillator.frequency.value = 108;
      const slipCurve = new Float32Array(2048);
      for (let index = 0; index < slipCurve.length; index += 1) {
        const value = (index / (slipCurve.length - 1)) * 2 - 1;
        const stuck = Math.tanh((value + 0.38) * 7.5);
        const released = Math.tanh((value - 0.52) * 2.2);
        slipCurve[index] = (stuck - released - 0.72) * 0.72;
      }
      slipShaper.curve = slipCurve;
      slipShaper.oversample = "4x";
      slipBrightness.type = "lowpass";
      slipBrightness.frequency.value = 6200;
      slipBrightness.Q.value = 0.62;
      membraneMode.type = "bandpass";
      membraneMode.frequency.value = 900;
      membraneMode.Q.value = 1.05;
      vowelF1.type = "bandpass";
      vowelF1.frequency.value = 1350;
      vowelF1.Q.value = 1.35;
      vowelF2.type = "bandpass";
      vowelF2.frequency.value = 2100;
      vowelF2.Q.value = 1.25;
      cavityMode.type = "bandpass";
      cavityMode.frequency.value = 3100;
      cavityMode.Q.value = 1.05;
      airMode.type = "bandpass";
      airMode.frequency.value = 4200;
      airMode.Q.value = 0.58;
      const noiseBuffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
      const noiseData = noiseBuffer.getChannelData(0);
      let coloredNoise = 0;
      let noiseSeed = 0x6d2b79f5;
      for (let index = 0; index < noiseData.length; index += 1) {
        noiseSeed = (Math.imul(noiseSeed, 1_664_525) + 1_013_904_223) >>> 0;
        const white = (noiseSeed / 0xffffffff) * 2 - 1;
        coloredNoise = coloredNoise * 0.55 + white * 0.72;
        noiseData[index] = coloredNoise;
      }
      frictionNoise.buffer = noiseBuffer;
      frictionNoise.loop = true;
      frictionBand.type = "bandpass";
      frictionBand.frequency.value = 2600;
      frictionBand.Q.value = 0.45;
      dryFrictionGain.gain.value = 0.008;
      membraneGain.gain.value = 0.58;
      vowelF1Gain.gain.value = 1;
      vowelF2Gain.gain.value = 0.82;
      cavityGain.gain.value = 0.46;
      airModeGain.gain.value = 0.06;
      frictionNoiseGain.gain.value = 0;
      gain.gain.value = 0;
      safetyHighpass.type = "highpass";
      safetyHighpass.frequency.value = 480;
      safetyHighpass.Q.value = 0.58;
      safetyLowpass.type = "lowpass";
      safetyLowpass.frequency.value = 6500;
      safetyLowpass.Q.value = 0.55;
      compressor.threshold.value = -14;
      compressor.knee.value = 14;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.006;
      compressor.release.value = 0.13;
      const slipSource = slipOscillator.connect(slipShaper).connect(slipBrightness);
      slipSource.connect(dryFrictionGain).connect(gain);
      slipSource.connect(membraneMode).connect(membraneGain).connect(gain);
      slipSource.connect(vowelF1).connect(vowelF1Gain).connect(gain);
      slipSource.connect(vowelF2).connect(vowelF2Gain).connect(gain);
      slipSource.connect(cavityMode).connect(cavityGain).connect(gain);
      slipSource.connect(airMode).connect(airModeGain).connect(gain);
      frictionNoise
        .connect(frictionBand)
        .connect(frictionNoiseGain)
        .connect(gain);
      gain
        .connect(safetyHighpass)
        .connect(safetyLowpass)
        .connect(compressor)
        .connect(context.destination);
      slipOscillator.start();
      frictionNoise.start();
      created = true;
      audioRef.current = {
        context,
        slipOscillator,
        frictionNoise,
        slipShaper,
        slipBrightness,
        membraneMode,
        vowelF1,
        vowelF2,
        cavityMode,
        airMode,
        frictionBand,
        dryFrictionGain,
        membraneGain,
        vowelF1Gain,
        vowelF2Gain,
        cavityGain,
        airModeGain,
        frictionNoiseGain,
        gain,
        safetyHighpass,
        safetyLowpass,
        compressor,
      };
    }

    const context = audioRef.current.context;
    if (created || context.state !== "running") {
      unlockAudioContext(context);
    }
  }, []);

  const nudge = useCallback(
    (strength = 360) => {
      speedRef.current = Math.max(-980, speedRef.current - strength);
      ensureAudio();
    },
    [ensureAudio],
  );

  const previewSound = useCallback(() => {
    if (!soundOnRef.current) {
      soundOnRef.current = true;
      setSoundOn(true);
    }
    nudge(680);
  }, [nudge]);

  const emitWah = useCallback((speed: number) => {
    const layer = wahLayerRef.current;
    if (!layer || layer.childElementCount >= 6) return;
    const size = layer.clientWidth;
    const angle = Math.random() * Math.PI * 2;
    const radius = size * (0.34 + Math.random() * 0.05);
    const startX = size / 2 + Math.sin(angle) * radius;
    const startY = size / 2 + Math.cos(angle) * radius;
    const distance = Math.min(118, 58 + speed * 0.055);
    const direction = speedRef.current >= 0 ? 1 : -1;
    const deltaX = Math.cos(angle) * distance * direction;
    const deltaY = -Math.sin(angle) * distance * direction;
    const tilt = ((angleRef.current + 12) % 42) - 21;
    const wah = document.createElement("span");
    wah.className = "flying-wah";
    wah.textContent = "哇";
    wah.style.left = `${startX}px`;
    wah.style.top = `${startY}px`;
    wah.style.fontSize = `${Math.min(38, 21 + speed * 0.016)}px`;
    layer.appendChild(wah);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const animation = wah.animate(
      reducedMotion
        ? [
            { opacity: 0, transform: "translate(-50%, -50%) scale(.75)" },
            { opacity: 0.82, transform: "translate(-50%, -50%) scale(1)" },
            { opacity: 0, transform: "translate(-50%, -50%) scale(.8)" },
          ]
        : [
            {
              opacity: 0,
              transform: `translate(-50%, -50%) translate(0, 0) scale(.28) rotate(${tilt}deg)`,
            },
            {
              opacity: 0.96,
              transform: `translate(-50%, -50%) translate(${deltaX * 0.48}px, ${deltaY * 0.48}px) scale(1.28) rotate(${tilt + 5}deg)`,
              offset: 0.46,
            },
            {
              opacity: 0,
              transform: `translate(-50%, -50%) translate(${deltaX}px, ${deltaY}px) scale(.55) rotate(${tilt + 12}deg)`,
            },
          ],
      { duration: reducedMotion ? 420 : 820, easing: "cubic-bezier(.2,.72,.25,1)" },
    );
    animation.addEventListener("finish", () => wah.remove(), { once: true });
    animation.addEventListener("cancel", () => wah.remove(), { once: true });
  }, []);

  useEffect(() => {
    const tick = (time: number) => {
      const previous = lastFrameRef.current ?? time;
      const delta = Math.min((time - previous) / 1000, 0.05);
      lastFrameRef.current = time;

      if (pressedRef.current) {
        speedRef.current = Math.max(-980, speedRef.current - 920 * delta);
      } else {
        if (Math.abs(speedRef.current) < 110) {
          const pendulumAngle = (angleRef.current * Math.PI) / 180;
          speedRef.current += -Math.sin(pendulumAngle) * 150 * delta;
          speedRef.current *= Math.exp(-1.9 * delta);
        } else {
          speedRef.current *= Math.exp(-1.45 * delta);
        }
        if (Math.abs(speedRef.current) < 0.8) speedRef.current = 0;
      }

      const absoluteSpeed = Math.abs(speedRef.current);
      angleRef.current = (angleRef.current + speedRef.current * delta) % 360;
      if (toyStageRef.current) {
        const spinIntensity = Math.max(0, Math.min(1, (absoluteSpeed - 120) / 620));
        toyStageRef.current.style.setProperty(
          "--spin-intensity",
          spinIntensity.toFixed(3),
        );
        toyStageRef.current.style.setProperty(
          "--spin-angle",
          `${angleRef.current * 1.35}deg`,
        );
      }
      if (orbitRef.current) {
        orbitRef.current.style.transform = `rotate(${angleRef.current}deg)`;
      }
      const cordAngle = (angleRef.current * Math.PI) / 180;
      const slack = 1 - Math.min(1, absoluteSpeed / 340);
      const sagDirection = Math.sin(cordAngle) >= 0 ? 1 : -1;
      const targetSag = (18 + 24 * Math.abs(Math.sin(cordAngle))) * slack * sagDirection;
      cordSagRef.current +=
        (targetSag - cordSagRef.current) * (1 - Math.exp(-7 * delta));
      const cordControl = 50 + cordSagRef.current;
      const cordPath = `M 50 0 C ${cordControl} 92 ${cordControl} 218 50 300`;
      cordBaseRef.current?.setAttribute("d", cordPath);
      cordStripeRef.current?.setAttribute("d", cordPath);

      const targetWingSpread = Math.min(1, absoluteSpeed / 520);
      wingSpreadRef.current +=
        (targetWingSpread - wingSpreadRef.current) * (1 - Math.exp(-9 * delta));
      const wingSpread = wingSpreadRef.current;
      const gravitySwing = Math.sin(cordAngle) * (1 - wingSpread);
      const flutterAmount =
        absoluteSpeed > 70 && !reducedMotionRef.current ? 1.2 + wingSpread * 4.2 : 0;
      const flutterPhase = time * (0.024 + absoluteSpeed * 0.000014);
      const wingAngle =
        6 + wingSpread * 31 + Math.abs(gravitySwing) * 5 +
        Math.sin(flutterPhase) * flutterAmount;
      cicadaRef.current?.style.setProperty("--wing-left-angle", `${wingAngle}deg`);
      cicadaRef.current?.style.setProperty("--wing-right-angle", `${wingAngle}deg`);

      if (absoluteSpeed > 90) {
        wahAccumulatorRef.current += (absoluteSpeed * delta) / 360;
        const completedWahs = Math.floor(wahAccumulatorRef.current);
        if (completedWahs > 0) {
          wahAccumulatorRef.current -= completedWahs;
          pendingWahsRef.current += completedWahs;
          const previousSessionWahs = sessionWahsRef.current;
          sessionWahsRef.current += completedWahs;
          setStats((current) => ({
            ...current,
            wahs: current.wahs + completedWahs,
            mine: current.mine + completedWahs,
          }));
          if (
            absoluteSpeed > 520 &&
            Math.floor(sessionWahsRef.current / 8) > Math.floor(previousSessionWahs / 8)
          ) {
            setCritBurst((current) => current + 1);
          }
          for (let index = 0; index < Math.min(completedWahs, 2); index += 1) {
            emitWah(absoluteSpeed);
          }
          if (time - lastVibrateRef.current > 280) {
            navigator.vibrate?.(absoluteSpeed > 680 ? 18 : 10);
            lastVibrateRef.current = time;
          }
        }
      }

      const audio = audioRef.current;
      if (audio) {
        const profile = soundProfileRef.current;
        const toneShift = mapToneToShift(profile.tone);
        const bodyShift = (profile.body - 50) / 50;
        const toneScale = 1 + toneShift * 0.2;
        const paceScale = 0.72 + profile.pace * 0.0056;
        const volumeScale = 0.55 + profile.volume * 0.009;
        const audioActive = Math.min(1, absoluteSpeed / 720);
        const rhythm = audioRhythmRef.current;
        let groove = wahGroove[rhythm.beat];
        const baseWahRate = 0.68 + audioActive * 1.52;
        rhythm.phase += delta * baseWahRate * groove.rate * paceScale;
        if (rhythm.phase >= 1) {
          rhythm.phase %= 1;
          rhythm.beat = (rhythm.beat + 1) % wahGroove.length;
          groove = wahGroove[rhythm.beat];
        }
        const attack = smoothStep((rhythm.phase - 0.018) / 0.1);
        const release = 1 - smoothStep((rhythm.phase - 0.69) / 0.27);
        const vowelOpen = smoothStep((rhythm.phase - 0.035) / 0.27);
        const membraneEnvelope = attack * release * groove.accent;
        const aerodynamicLoad =
          0.91 + 0.09 * Math.cos(cordAngle * 2 + 0.35);
        const drive = Math.pow(audioActive, 1.32);
        const amount = soundOnRef.current
          ? 1.25 * volumeScale * drive * (0.24 + 0.76 * membraneEnvelope) * aerodynamicLoad
          : 0;
        audio.gain.gain.setTargetAtTime(amount, audio.context.currentTime, 0.018);
        const tensionFlutter =
          3.5 * Math.sin(rhythm.phase * Math.PI * 2 + cordAngle * 0.4);
        const slipRate =
          (68 + absoluteSpeed * 0.052 + tensionFlutter * 0.45) *
          (1 + toneShift * 0.08);
        audio.slipOscillator.frequency.setTargetAtTime(
          Math.min(128, Math.max(64, slipRate)),
          audio.context.currentTime,
          0.035,
        );
        audio.slipBrightness.frequency.setTargetAtTime(
          5_100 + toneShift * 1_050 + 650 * audioActive + 320 * vowelOpen,
          audio.context.currentTime,
          0.055,
        );
        audio.membraneMode.frequency.setTargetAtTime(
          (760 + 190 * audioActive + 75 * Math.sin(cordAngle * 2)) * toneScale,
          audio.context.currentTime,
          0.07,
        );
        audio.vowelF1.frequency.setTargetAtTime(
          (1_180 + 260 * vowelOpen + 140 * audioActive) * toneScale,
          audio.context.currentTime,
          0.032,
        );
        audio.vowelF2.frequency.setTargetAtTime(
          (1_820 + 390 * vowelOpen + 210 * audioActive) * toneScale,
          audio.context.currentTime,
          0.04,
        );
        audio.cavityMode.frequency.setTargetAtTime(
          (2_680 + 460 * vowelOpen + 260 * audioActive) * toneScale,
          audio.context.currentTime,
          0.065,
        );
        audio.airMode.frequency.setTargetAtTime(
          (3_650 + 520 * audioActive + 300 * vowelOpen) * toneScale,
          audio.context.currentTime,
          0.055,
        );
        audio.frictionBand.frequency.setTargetAtTime(
          (2_050 + 720 * audioActive + 240 * Math.sin(cordAngle * 2 + 1.1)) *
            toneScale,
          audio.context.currentTime,
          0.08,
        );
        audio.frictionNoiseGain.gain.setTargetAtTime(
          (0.018 + 0.15 * drive) *
            (0.35 + 0.65 * membraneEnvelope) *
            (1 + toneShift * 0.28),
          audio.context.currentTime,
          0.055,
        );
        audio.membraneGain.gain.setTargetAtTime(
          0.58 * (1 + bodyShift * 0.3),
          audio.context.currentTime,
          0.08,
        );
        audio.vowelF1Gain.gain.setTargetAtTime(
          1 * (1 + bodyShift * 0.22),
          audio.context.currentTime,
          0.08,
        );
        audio.vowelF2Gain.gain.setTargetAtTime(
          0.82 * (1 + bodyShift * 0.16),
          audio.context.currentTime,
          0.08,
        );
        audio.cavityGain.gain.setTargetAtTime(
          0.46 * (1 + bodyShift * 0.38),
          audio.context.currentTime,
          0.08,
        );
        audio.airModeGain.gain.setTargetAtTime(
          0.06 * (1 - bodyShift * 0.28 + toneShift * 0.24),
          audio.context.currentTime,
          0.08,
        );
        audio.safetyLowpass.frequency.setTargetAtTime(
          6_500 + toneShift * 900,
          audio.context.currentTime,
          0.09,
        );
      }

      if (time - lastStatusRef.current > 180) {
        const speed = Math.abs(speedRef.current);
        setStatus(
          pressedRef.current
            ? "再快一点！"
            : speed > 620
              ? "哇——哇——"
              : speed > 130
                ? "哇、哇、哇"
                : "按住屏幕 · 转起来",
        );
        lastStatusRef.current = time;
      }

      frameRef.current = requestAnimationFrame(tick);
    };

    frameRef.current = requestAnimationFrame(tick);
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      const audio = audioRef.current;
      if (audio) {
        audio.slipOscillator.stop();
        audio.frictionNoise.stop();
        void audio.context.close();
      }
    };
  }, [emitWah]);

  useEffect(() => {
    let stopped = false;
    let syncInFlight = false;

    const update = async () => {
      if (syncInFlight) return;
      syncInFlight = true;
      const wahs = Math.min(500, pendingWahsRef.current);
      pendingWahsRef.current -= wahs;
      try {
        const response = await fetch("/api/stats", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ visitorId: visitorId(), wahs }),
          cache: "no-store",
        });
        if (!response.ok) throw new Error("stats sync failed");
        const next = (await response.json()) as Stats;
        if (!stopped) {
          const optimisticWahs = pendingWahsRef.current;
          setStats({
            ...next,
            wahs: next.wahs + optimisticWahs,
            mine: next.mine + optimisticWahs,
          });
        }
      } catch {
        pendingWahsRef.current += wahs;
        // The toy remains fully playable when the counter is temporarily offline.
      } finally {
        syncInFlight = false;
      }
    };

    void update();
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void update();
    }, 4_000);

    const onVisibility = () => {
      if (document.visibilityState === "visible") void update();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const onPageHide = () => {
      while (pendingWahsRef.current > 0) {
        const wahs = Math.min(500, pendingWahsRef.current);
        const payload = new Blob(
          [JSON.stringify({ visitorId: visitorId(), wahs })],
          { type: "application/json" },
        );
        if (!navigator.sendBeacon("/api/stats", payload)) break;
        pendingWahsRef.current -= wahs;
      }
    };
    window.addEventListener("pagehide", onPageHide);

    return () => {
      stopped = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
    };
  }, []);

  const enableMotion = useCallback(async () => {
    if (motionEnabledRef.current || motionStartingRef.current) return;
    motionStartingRef.current = true;
    ensureAudio();
    try {
      const MotionEvent = window.DeviceMotionEvent as typeof DeviceMotionEvent & {
        requestPermission?: () => Promise<"granted" | "denied">;
      };
      const OrientationEvent = window.DeviceOrientationEvent as typeof DeviceOrientationEvent & {
        requestPermission?: () => Promise<"granted" | "denied">;
      };
      const requestPermission = async (
        EventType:
          | (typeof MotionEvent & { requestPermission?: () => Promise<"granted" | "denied"> })
          | (typeof OrientationEvent & { requestPermission?: () => Promise<"granted" | "denied"> }),
      ) => {
        if (!EventType) return false;
        if (!EventType.requestPermission) return true;
        try {
          return (await EventType.requestPermission()) === "granted";
        } catch {
          return false;
        }
      };
      const [motionAllowed, orientationAllowed] = await Promise.all([
        requestPermission(MotionEvent),
        requestPermission(OrientationEvent),
      ]);

      if (!motionAllowed && !orientationAllowed) {
        setMotionState("denied");
        return;
      }

      let previous: { x: number; y: number; z: number } | null = null;
      let previousOrientation: { alpha: number; beta: number; gamma: number } | null =
        null;
      let smoothedForce = 0;
      let lastImpulse = 0;
      let lastHaptic = 0;
      let lastMotionSample = 0;
      let lastOrientationSample = 0;
      const applyShakeForce = (force: number, now: number) => {
        smoothedForce = smoothedForce * 0.62 + force * 0.38;
        const isShaking = force > 1.35 || smoothedForce > 1.05;
        if (!isShaking || now - lastImpulse <= 72) return;

        const strength = Math.min(
          440,
          Math.max(110, 78 + force * 46 + smoothedForce * 26),
        );
        nudge(strength);
        if (now - lastHaptic > 240) {
          navigator.vibrate?.(8);
          lastHaptic = now;
        }
        lastImpulse = now;
      };
      const onMotion = (event: DeviceMotionEvent) => {
        const linearAcceleration = event.acceleration;
        const hasLinearAcceleration =
          linearAcceleration &&
          [linearAcceleration.x, linearAcceleration.y, linearAcceleration.z].some(
            (value) => typeof value === "number",
          );
        const gravityAcceleration = event.accelerationIncludingGravity;
        const hasGravityAcceleration =
          gravityAcceleration &&
          [gravityAcceleration.x, gravityAcceleration.y, gravityAcceleration.z].some(
            (value) => typeof value === "number",
          );
        const rotation = event.rotationRate;
        const hasRotation =
          rotation &&
          [rotation.alpha, rotation.beta, rotation.gamma].some(
            (value) => typeof value === "number",
          );
        if (!hasLinearAcceleration && !hasGravityAcceleration && !hasRotation) return;
        const acceleration = hasLinearAcceleration
          ? linearAcceleration
          : gravityAcceleration;
        const current = {
          x: acceleration?.x ?? 0,
          y: acceleration?.y ?? 0,
          z: acceleration?.z ?? 0,
        };
        const linearForce = hasLinearAcceleration
          ? Math.hypot(current.x, current.y, current.z)
          : 0;
        const changeForce = previous
          && (hasLinearAcceleration || hasGravityAcceleration)
          ? Math.hypot(
              current.x - previous.x,
              current.y - previous.y,
              current.z - previous.z,
            )
          : 0;
        if (hasLinearAcceleration || hasGravityAcceleration) previous = current;
        const rotationForce = hasRotation
          ? Math.hypot(
              rotation.alpha ?? 0,
              rotation.beta ?? 0,
              rotation.gamma ?? 0,
            ) / 65
          : 0;
        const force = Math.max(linearForce, changeForce * 0.9, rotationForce);
        const now = performance.now();
        lastMotionSample = now;
        applyShakeForce(force, now);
      };
      const shortestAngleDelta = (current: number, prior: number) =>
        Math.abs(((current - prior + 540) % 360) - 180);
      const onOrientation = (event: DeviceOrientationEvent) => {
        const values = [event.alpha, event.beta, event.gamma];
        if (!values.some((value) => typeof value === "number")) return;
        const now = performance.now();
        const current = {
          alpha: event.alpha ?? 0,
          beta: event.beta ?? 0,
          gamma: event.gamma ?? 0,
        };
        if (now - lastMotionSample < 480) {
          previousOrientation = current;
          lastOrientationSample = now;
          return;
        }
        if (previousOrientation) {
          const elapsed = Math.max(16, now - lastOrientationSample);
          const delta = Math.hypot(
            shortestAngleDelta(current.alpha, previousOrientation.alpha) * 0.18,
            shortestAngleDelta(current.beta, previousOrientation.beta),
            shortestAngleDelta(current.gamma, previousOrientation.gamma),
          );
          applyShakeForce(delta * (16 / elapsed) * 0.25, now);
        }
        previousOrientation = current;
        lastOrientationSample = now;
      };

      motionCleanupRef.current?.();
      if (motionAllowed) {
        window.addEventListener("devicemotion", onMotion, { passive: true });
      }
      if (orientationAllowed) {
        window.addEventListener("deviceorientation", onOrientation, { passive: true });
        window.addEventListener(
          "deviceorientationabsolute",
          onOrientation as EventListener,
          { passive: true },
        );
      }
      motionCleanupRef.current = () => {
        window.removeEventListener("devicemotion", onMotion);
        window.removeEventListener("deviceorientation", onOrientation);
        window.removeEventListener(
          "deviceorientationabsolute",
          onOrientation as EventListener,
        );
      };
      motionEnabledRef.current = true;
      setMotionState("ready");
      setStatus("摇一摇 · 已开启");
    } catch {
      setMotionState("denied");
    } finally {
      motionStartingRef.current = false;
    }
  }, [ensureAudio, nudge]);

  const disableMotion = useCallback(() => {
    motionCleanupRef.current?.();
    motionCleanupRef.current = null;
    motionEnabledRef.current = false;
    motionStartingRef.current = false;
    setMotionState("idle");
    setStatus("摇一摇 · 已关闭");
  }, []);

  const startSpin = () => {
    pressedRef.current = true;
    nudge(72);
  };

  const stopSpin = () => {
    pressedRef.current = false;
  };

  const aimStick = useCallback((clientX: number, clientY: number) => {
    const stage = toyStageRef.current;
    const pivot = pivotRef.current;
    if (!stage || !pivot) return;

    const bounds = stage.getBoundingClientRect();
    const deltaX = clientX - (bounds.left + bounds.width / 2);
    const deltaY = clientY - (bounds.top + bounds.height / 2);
    if (Math.hypot(deltaX, deltaY) < 12) return;

    const angle = (Math.atan2(deltaY, deltaX) * 180) / Math.PI + 90;
    pivot.style.setProperty("--stick-angle", `${angle}deg`);
  }, []);

  const cycleStyle = () => {
    setToyStyle((current) => {
      const index = styles.findIndex((style) => style.id === current);
      return styles[(index + 1) % styles.length].id;
    });
  };

  const currentStyle = styles.find((style) => style.id === toyStyle) ?? styles[0];

  const openShareCard = async () => {
    if (shareBusy) return;
    setSoundPanelOpen(false);
    setShareBusy(true);
    try {
      setShareCard(await createShareCard(toyStyle));
    } catch {
      setStatus("分享卡没生成出来 · 再试一次");
    } finally {
      setShareBusy(false);
    }
  };

  const saveShareCard = () => {
    if (!shareCard) return;
    const link = document.createElement("a");
    link.href = shareCard;
    link.download = "在线竹知了-分享卡.png";
    link.click();
  };

  const shareImage = async () => {
    if (!shareCard) return;
    const blob = await (await fetch(shareCard)).blob();
    const file = new File([blob], "在线竹知了.png", { type: "image/png" });
    if (navigator.share && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({
          title: "在线竹知了",
          text: "按住屏幕，听见夏天",
          files: [file],
        });
      } catch (error) {
        if (!(error instanceof DOMException) || error.name !== "AbortError") {
          saveShareCard();
        }
      }
      return;
    }
    saveShareCard();
  };

  return (
    <main
      className={`page style-${toyStyle}`}
      onPointerDown={(event) => {
        const target = event.target;
        if (
          target instanceof Element &&
          target.closest(
            "button, a, [role='dialog'], .share-backdrop, .sound-backdrop",
          )
        ) {
          return;
        }
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          // Embedded browsers may expose pointer events without capture.
        }
        aimStick(event.clientX, event.clientY);
        startSpin();
      }}
      onPointerMove={(event) => {
        if (pressedRef.current) aimStick(event.clientX, event.clientY);
      }}
      onPointerUp={stopSpin}
      onPointerCancel={stopSpin}
    >
      <div className="sun" aria-hidden="true" />
      <div className="leaf-shadow" aria-hidden="true" />

      <header className="topbar">
        <div className="brand" aria-label="在线竹知了">
          <span className="brand-mark">知</span>
          <span>在线竹知了</span>
        </div>
        <div className="topbar-actions">
          <div className="stats" aria-live="polite">
            <span className="stat-item">
              <i className="live-dot" aria-hidden="true" />
              <strong>{stats.online.toLocaleString("zh-CN")}</strong> 人正转
            </span>
            <span className="stat-divider" aria-hidden="true" />
            <span className="stat-item">
              <strong>{stats.total.toLocaleString("zh-CN")}</strong> 人玩过
            </span>
            <span className="stat-divider" aria-hidden="true" />
            <span className="stat-item stat-wahs">
              <span>
                <strong>{(stats.wahs ?? 0).toLocaleString("zh-CN")}</strong> 声哇
              </span>
              <small className="mine-wahs">
                我的
                <b className="mine-value" key={stats.mine}>
                  {(stats.mine ?? 0).toLocaleString("zh-CN")}
                </b>
                哇
                {critBurst > 0 ? (
                  <i className="mine-critical" key={critBurst} aria-hidden="true">
                    暴击
                  </i>
                ) : null}
              </small>
            </span>
          </div>
          <a
            className="szlk-entry"
            href="https://szlk.ai/"
            target="_blank"
            rel="noreferrer"
            aria-label="访问 SZLK.AI，发现更多好玩项目"
          >
            SZLK.AI <span aria-hidden="true">↗</span>
          </a>
        </div>
      </header>

      <section className="hero" aria-labelledby="main-title">
        <div className="copy">
          <p className="eyebrow">盛夏限定 · 民间小玩意儿</p>
          <h1 id="main-title">
            千万以内
            <br />
            <em>最好玩的竹知了</em>
          </h1>
          <p className="subtitle">不用买 · 也能转｜按住屏幕 · 听见夏天</p>
        </div>

        <div className="play-area">
          <button
            className="toy-stage"
            ref={toyStageRef}
            type="button"
            aria-label="按住让竹知了旋转"
            onPointerDown={(event) => {
              try {
                event.currentTarget.setPointerCapture(event.pointerId);
              } catch {
                // Some embedded browsers expose pointer events without capture.
              }
              aimStick(event.clientX, event.clientY);
              startSpin();
            }}
            onPointerUp={stopSpin}
            onPointerCancel={stopSpin}
            onKeyDown={(event) => {
              if ((event.key === " " || event.key === "Enter") && !event.repeat) {
                event.preventDefault();
                startSpin();
              }
            }}
            onKeyUp={(event) => {
              if (event.key === " " || event.key === "Enter") stopSpin();
            }}
          >
            <span className="motion-ring motion-ring-one" aria-hidden="true" />
            <span className="motion-ring motion-ring-two" aria-hidden="true" />
            <span className="wind-layer" aria-hidden="true">
              <i className="wind-band wind-band-one" />
              <i className="wind-band wind-band-two" />
              <i className="wind-slice wind-slice-one" />
              <i className="wind-slice wind-slice-two" />
              <i className="wind-slice wind-slice-three" />
            </span>
            <span className="wah-layer" ref={wahLayerRef} aria-hidden="true" />
            <span className="pivot" ref={pivotRef} aria-hidden="true">
              <span className="handle" />
              <span className="handle-cap" />
            </span>
            <span className="orbit" ref={orbitRef} aria-hidden="true">
              <svg className="cord" viewBox="0 0 100 300" preserveAspectRatio="none">
                <path ref={cordBaseRef} className="cord-base" d="M 50 0 C 70 92 70 218 50 300" />
                <path ref={cordStripeRef} className="cord-stripe" d="M 50 0 C 70 92 70 218 50 300" />
              </svg>
              <span className="cicada" ref={cicadaRef}>
                <span className="wing wing-left">
                  <i />
                </span>
                <span className="wing wing-right">
                  <i />
                </span>
                <span className="cicada-body">
                  <span className="head-band" />
                  <span className="eye eye-left" />
                  <span className="eye eye-right" />
                  <span className="body-ring ring-one" />
                  <span className="body-ring ring-two" />
                </span>
              </span>
            </span>
            <span className="press-label">{status}</span>
          </button>
        </div>
      </section>

      <section className="controls" aria-label="玩法设置">
        <button
          type="button"
          className={`icon-action theme-action theme-${toyStyle}`}
          onClick={cycleStyle}
          aria-label={`切换竹知了样式，当前${currentStyle.label}`}
          title={`当前${currentStyle.label}，点击切换`}
        >
          <ThemeIcon />
        </button>
        <button
          type="button"
          className={`icon-action sound-action ${soundOn ? "is-active" : ""}`}
          onClick={() => setSoundOn((value) => !value)}
          aria-label={soundOn ? "关闭声音" : "开启声音"}
          aria-pressed={soundOn}
          title={soundOn ? "声音已开启" : "声音已关闭"}
        >
          <SoundIcon enabled={soundOn} />
        </button>
        <button
          type="button"
          className={`icon-action tune-action ${soundPanelOpen ? "is-active" : ""}`}
          onClick={() => {
            setShareCard(null);
            setSoundPanelOpen(true);
          }}
          aria-haspopup="dialog"
          aria-expanded={soundPanelOpen}
          aria-label="定制蝉鸣声音"
          title="定制蝉鸣声音"
        >
          <TuneIcon />
        </button>
        <button
          type="button"
          className={`icon-action motion-action motion-${motionState}`}
          onClick={() => {
            if (motionState === "ready") disableMotion();
            else void enableMotion();
          }}
          aria-pressed={motionState === "ready"}
          aria-label={
            motionState === "ready"
              ? "关闭摇一摇"
              : motionState === "denied"
                ? "重新申请摇一摇权限"
                : "开启摇一摇"
          }
          title={motionState === "ready" ? "摇一摇已开启，点击关闭" : "开启摇一摇"}
        >
          <MotionIcon />
        </button>
        <button
          type="button"
          className={`icon-action share-action ${shareBusy ? "is-busy" : ""}`}
          onClick={() => void openShareCard()}
          disabled={shareBusy}
          aria-label={shareBusy ? "正在生成分享卡" : "生成分享卡"}
          title="生成分享卡"
        >
          <ShareIcon />
        </button>
      </section>

      {soundPanelOpen ? (
        <div
          className="sound-backdrop"
          role="presentation"
          onClick={() => setSoundPanelOpen(false)}
        >
          <section
            className="sound-sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="sound-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="sound-sheet-header">
              <div>
                <p className="sound-kicker">我的夏日声线</p>
                <h2 id="sound-title">定制这只竹知了的声音</h2>
              </div>
              <button
                ref={soundPanelCloseRef}
                type="button"
                className="sound-close"
                onClick={() => setSoundPanelOpen(false)}
                aria-label="关闭声音定制"
              >
                <CloseIcon />
              </button>
            </div>
            <p className="sound-intro">拖动滑杆，转起来时会立刻换成这副声线。</p>
            <div className="sound-control-list">
              {soundControls.map((control) => (
                <SoundControl
                  key={control.key}
                  control={control}
                  value={soundProfile[control.key]}
                  onChange={updateSoundProfile}
                />
              ))}
            </div>
            <div className="sound-sheet-actions">
              <button type="button" className="sound-reset" onClick={resetSoundProfile}>
                恢复原声
              </button>
              <button type="button" className="sound-preview" onClick={previewSound}>
                试听这声
              </button>
            </div>
            <p className="sound-save-note">调整会自动保存在这台设备上</p>
          </section>
        </div>
      ) : null}

      {shareCard ? (
        <div className="share-backdrop" role="presentation" onClick={() => setShareCard(null)}>
          <section
            className="share-sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="share-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="share-sheet-header">
              <h2 id="share-title">分享这只竹知了</h2>
              <button
                type="button"
                className="share-close"
                onClick={() => setShareCard(null)}
                aria-label="关闭分享卡"
              >
                <CloseIcon />
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="share-card-preview" src={shareCard} alt="带二维码的竹知了分享卡" />
            <div className="share-sheet-actions">
              <button type="button" className="share-primary" onClick={() => void shareImage()}>
                分享图片
              </button>
              <button type="button" className="share-secondary" onClick={saveShareCard}>
                保存图片
              </button>
            </div>
          </section>
        </div>
      ) : null}

      <footer>
        <span className="footer-left">
          <Link href="/legal">隐私政策与用户协议</Link>
          <span>竹一转 · 夏天就来了</span>
        </span>
        <span>把手机递给下一个人</span>
      </footer>
    </main>
  );
}
