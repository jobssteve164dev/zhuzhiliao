"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type ToyStyle = "realistic" | "traditional" | "paper";

type Stats = {
  online: number;
  total: number;
  wahs: number;
};

const styles: Array<{ id: ToyStyle; label: string; detail: string }> = [
  { id: "realistic", label: "仿真", detail: "青竹" },
  { id: "traditional", label: "传统", detail: "朱漆" },
  { id: "paper", label: "纸艺", detail: "剪纸" },
];

function visitorId() {
  const key = "zhuzhiliao-visitor";
  const current = window.localStorage.getItem(key);
  if (current) return current;

  const next = crypto.randomUUID();
  window.localStorage.setItem(key, next);
  return next;
}

export default function Home() {
  const [toyStyle, setToyStyle] = useState<ToyStyle>("realistic");
  const [stats, setStats] = useState<Stats>({ online: 1, total: 1, wahs: 0 });
  const [motionState, setMotionState] = useState<"idle" | "ready" | "denied">(
    "idle",
  );
  const [soundOn, setSoundOn] = useState(true);
  const [status, setStatus] = useState("按住竹知了 · 转起来");

  const orbitRef = useRef<HTMLDivElement>(null);
  const pressedRef = useRef(false);
  const angleRef = useRef(72);
  const speedRef = useRef(0);
  const frameRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number | null>(null);
  const lastStatusRef = useRef(0);
  const lastVibrateRef = useRef(0);
  const wahAccumulatorRef = useRef(0);
  const pendingWahsRef = useRef(0);
  const audioRef = useRef<{
    context: AudioContext;
    oscillator: OscillatorNode;
    modulator: OscillatorNode;
    filter: BiquadFilterNode;
    modDepth: GainNode;
    gain: GainNode;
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

  const ensureAudio = useCallback(() => {
    if (!soundOnRef.current) return;
    if (!audioRef.current) {
      const AudioContextClass =
        window.AudioContext ??
        (window as typeof window & { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioContextClass) return;

      const context = new AudioContextClass();
      const oscillator = context.createOscillator();
      const modulator = context.createOscillator();
      const filter = context.createBiquadFilter();
      const modDepth = context.createGain();
      const gain = context.createGain();
      oscillator.type = "sawtooth";
      oscillator.frequency.value = 68;
      modulator.type = "sine";
      modulator.frequency.value = 1.4;
      filter.type = "bandpass";
      filter.frequency.value = 360;
      filter.Q.value = 2.2;
      modDepth.gain.value = 170;
      gain.gain.value = 0;
      oscillator.connect(filter).connect(gain).connect(context.destination);
      modulator.connect(modDepth).connect(filter.frequency);
      oscillator.start();
      modulator.start();
      audioRef.current = {
        context,
        oscillator,
        modulator,
        filter,
        modDepth,
        gain,
      };
    }

    if (audioRef.current.context.state === "suspended") {
      void audioRef.current.context.resume();
    }
  }, []);

  const nudge = useCallback(
    (strength = 360) => {
      speedRef.current = Math.min(980, speedRef.current + strength);
      ensureAudio();
    },
    [ensureAudio],
  );

  useEffect(() => {
    const tick = (time: number) => {
      const previous = lastFrameRef.current ?? time;
      const delta = Math.min((time - previous) / 1000, 0.05);
      lastFrameRef.current = time;

      if (pressedRef.current) {
        speedRef.current = Math.min(980, speedRef.current + 920 * delta);
      } else {
        speedRef.current *= Math.exp(-1.45 * delta);
        if (Math.abs(speedRef.current) < 0.8) speedRef.current = 0;
      }

      const absoluteSpeed = Math.abs(speedRef.current);
      angleRef.current = (angleRef.current + speedRef.current * delta) % 360;
      if (orbitRef.current) {
        orbitRef.current.style.transform = `rotate(${angleRef.current}deg)`;
      }

      if (absoluteSpeed > 90) {
        wahAccumulatorRef.current += (absoluteSpeed * delta) / 360;
        const completedWahs = Math.floor(wahAccumulatorRef.current);
        if (completedWahs > 0) {
          wahAccumulatorRef.current -= completedWahs;
          pendingWahsRef.current += completedWahs;
          if (time - lastVibrateRef.current > 280) {
            navigator.vibrate?.(absoluteSpeed > 680 ? 18 : 10);
            lastVibrateRef.current = time;
          }
        }
      }

      const audio = audioRef.current;
      if (audio) {
        const amount = soundOnRef.current
          ? Math.min(0.064, absoluteSpeed / 13_500)
          : 0;
        audio.gain.gain.setTargetAtTime(amount, audio.context.currentTime, 0.035);
        audio.oscillator.frequency.setTargetAtTime(
          54 + absoluteSpeed * 0.085,
          audio.context.currentTime,
          0.04,
        );
        audio.modulator.frequency.setTargetAtTime(
          Math.max(0.8, absoluteSpeed / 170),
          audio.context.currentTime,
          0.05,
        );
        audio.filter.frequency.setTargetAtTime(
          270 + absoluteSpeed * 0.3,
          audio.context.currentTime,
          0.045,
        );
        audio.modDepth.gain.setTargetAtTime(
          120 + absoluteSpeed * 0.16,
          audio.context.currentTime,
          0.05,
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
                : "按住竹知了 · 转起来",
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
        audio.oscillator.stop();
        audio.modulator.stop();
        void audio.context.close();
      }
    };
  }, []);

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
        if (!stopped) setStats(next);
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
    ensureAudio();
    try {
      const MotionEvent = DeviceMotionEvent as typeof DeviceMotionEvent & {
        requestPermission?: () => Promise<"granted" | "denied">;
      };
      const permission = MotionEvent.requestPermission
        ? await MotionEvent.requestPermission()
        : "granted";

      if (permission !== "granted") {
        setMotionState("denied");
        return;
      }

      let previous = { x: 0, y: 0, z: 0 };
      let lastShake = 0;
      const onMotion = (event: DeviceMotionEvent) => {
        const acceleration = event.accelerationIncludingGravity;
        if (!acceleration) return;
        const current = {
          x: acceleration.x ?? 0,
          y: acceleration.y ?? 0,
          z: acceleration.z ?? 0,
        };
        const force =
          Math.abs(current.x - previous.x) +
          Math.abs(current.y - previous.y) +
          Math.abs(current.z - previous.z);
        previous = current;

        const now = performance.now();
        if (force > 17 && now - lastShake > 220) {
          nudge(Math.min(520, force * 18));
          navigator.vibrate?.(12);
          lastShake = now;
        }
      };

      window.addEventListener("devicemotion", onMotion, { passive: true });
      setMotionState("ready");
    } catch {
      setMotionState("denied");
    }
  }, [ensureAudio, nudge]);

  const startSpin = () => {
    pressedRef.current = true;
    ensureAudio();
    nudge(72);
  };

  const stopSpin = () => {
    pressedRef.current = false;
  };

  return (
    <main className={`page style-${toyStyle}`}>
      <div className="sun" aria-hidden="true" />
      <div className="leaf-shadow" aria-hidden="true" />

      <header className="topbar">
        <div className="brand" aria-label="在线竹知了">
          <span className="brand-mark">知</span>
          <span>在线竹知了</span>
        </div>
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
          <span className="stat-item">
            <strong>{(stats.wahs ?? 0).toLocaleString("zh-CN")}</strong> 声哇
          </span>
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
            type="button"
            aria-label="按住让竹知了旋转"
            onPointerDown={(event) => {
              try {
                event.currentTarget.setPointerCapture(event.pointerId);
              } catch {
                // Some embedded browsers expose pointer events without capture.
              }
              startSpin();
            }}
            onPointerUp={stopSpin}
            onPointerCancel={stopSpin}
            onPointerLeave={stopSpin}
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
            <span className="pivot" aria-hidden="true">
              <span className="handle" />
              <span className="handle-cap" />
            </span>
            <span className="orbit" ref={orbitRef} aria-hidden="true">
              <span className="cord" />
              <span className="cicada">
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
            <span className="press-label">
              <strong>{status}</strong>
              <small>长按或按住空格</small>
            </span>
          </button>
        </div>
      </section>

      <section className="controls" aria-label="玩法设置">
        <div className="style-picker">
          <span className="control-label">换一只</span>
          <div className="style-options">
            {styles.map((style) => (
              <button
                key={style.id}
                type="button"
                className={toyStyle === style.id ? "active" : ""}
                aria-pressed={toyStyle === style.id}
                onClick={() => setToyStyle(style.id)}
              >
                <span>{style.label}</span>
                <small>{style.detail}</small>
              </button>
            ))}
          </div>
        </div>

        <div className="extra-actions">
          <button
            type="button"
            className="secondary-action"
            onClick={() => setSoundOn((value) => !value)}
            aria-pressed={soundOn}
          >
            声音 {soundOn ? "开" : "关"}
          </button>
          <button
            type="button"
            className={`motion-action motion-${motionState}`}
            onClick={() => void enableMotion()}
            disabled={motionState === "ready"}
          >
            {motionState === "ready"
              ? "摇一摇已开启"
              : motionState === "denied"
                ? "未获得摇动权限"
                : "开启摇一摇"}
          </button>
        </div>
      </section>

      <footer>
        <span>竹一转 · 夏天就来了</span>
        <span>把手机递给下一个人</span>
      </footer>
    </main>
  );
}
