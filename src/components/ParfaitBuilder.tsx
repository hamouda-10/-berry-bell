import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, ShoppingBag, ChevronDown, Check } from 'lucide-react';
import {
  BASE_PRICE_EGP,
  FILL_TOPS,
  JAR_CX_RATIO,
  PARFAIT_STEPS,
  formatEgp,
} from '../data/parfaitData';
import { StepIcon } from './StepIcons';

interface ParfaitBuilderProps {
  cartCount: number;
  onOpenCart: () => void;
  onScrollToShop: () => void;
  onAddCustomParfait: (addedStepIds: string[], totalEgp: number, openCheckout: boolean) => void;
}

interface StageMetrics {
  W: number;
  H: number;
  SW: number;
  SH: number;
  SX: number;
  SY: number;
  u: number;
  portrait: boolean;
  fadeMode: 'none' | 'lr' | 'tb';
}

function computeStageMetrics(W: number, H: number): StageMetrics {
  const portrait = W / Math.max(H, 1) < 1;
  const u = Math.min(W * 0.01, H * 0.016);
  if (portrait) {
    const SH = Math.min(0.66 * H, 1.2 * W);
    const SW = (SH * 16) / 9;
    const SX = W / 2 - SW * JAR_CX_RATIO;
    const SY = 0.47 * H - 0.57 * SH;
    return { W, H, SW, SH, SX, SY, u, portrait: true, fadeMode: 'tb' };
  }

  let SW = Math.max(W, (H * 16) / 9);
  SW = Math.max(SW, W / (2 * JAR_CX_RATIO));
  let SH = (SW * 9) / 16;
  let fadeMode: 'none' | 'lr' | 'tb' = 'none';
  if (SH > 1.12 * H) {
    SH = 1.12 * H;
    SW = (SH * 16) / 9;
    fadeMode = 'lr';
  }
  const SX = W / 2 - SW * JAR_CX_RATIO;
  const SY = Math.max((H - SH) / 2, Math.max(60, 0.075 * H) - 0.085 * SH);
  return { W, H, SW, SH, SX, SY, u, portrait: false, fadeMode };
}

function buildJarMaskDataUrl(): string {
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 1280, 720);

  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.filter = 'blur(3px)';
  ctx.fillStyle = '#000000';

  // Mason jar silhouette: straight sides 507..760, shoulders, neck from y 188, base y 600
  ctx.beginPath();
  ctx.moveTo(548, 188);
  ctx.lineTo(719, 188);
  ctx.lineTo(722, 224);
  ctx.quadraticCurveTo(760, 240, 760, 286);
  ctx.lineTo(760, 568);
  ctx.quadraticCurveTo(760, 602, 725, 602);
  ctx.lineTo(542, 602);
  ctx.quadraticCurveTo(507, 602, 507, 568);
  ctx.lineTo(507, 286);
  ctx.quadraticCurveTo(507, 240, 545, 224);
  ctx.closePath();
  ctx.fill();

  // Ellipse over contents crown at (633, 170) r 118 x 62
  ctx.beginPath();
  ctx.ellipse(633, 170, 118, 62, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  return canvas.toDataURL('image/png');
}

export const ParfaitBuilder: React.FC<ParfaitBuilderProps> = ({
  cartCount,
  onOpenCart,
  onScrollToShop,
  onAddCustomParfait,
}) => {
  const containerRef = useRef<HTMLElement | null>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const timersRef = useRef<number[]>([]);
  const rafRef = useRef<number | null>(null);
  const priceRafRef = useRef<number | null>(null);

  const [metrics, setMetrics] = useState<StageMetrics>(() =>
    computeStageMetrics(
      typeof window !== 'undefined' ? window.innerWidth : 1440,
      typeof window !== 'undefined' ? window.innerHeight : 900
    )
  );
  const [jarMaskUrl, setJarMaskUrl] = useState<string>('');
  const [ready, setReady] = useState(false);
  const [hasEnteredOnce, setHasEnteredOnce] = useState(false);

  // Builder state
  const [stepCount, setStepCount] = useState(0); // 0..7 completed steps
  const [skippedCrunch, setSkippedCrunch] = useState(false);
  const [busy, setBusy] = useState(false);
  const [pouring, setPouring] = useState(false);
  const [autoPlaying, setAutoPlaying] = useState(false);

  // Video layer visibility
  const [activeVideoIdx, setActiveVideoIdx] = useState(0);
  const [prevVideoIdx, setPrevVideoIdx] = useState<number | null>(null);
  const [fadingInIdx, setFadingInIdx] = useState<number | null>(null);

  // Behind-jar word state
  const [wordText, setWordText] = useState('');
  const [wordColor, setWordColor] = useState('#b07a4a');
  const [wordVisible, setWordVisible] = useState(false);
  const [isEnjoyWord, setIsEnjoyWord] = useState(false);

  // Receipt / Serving / Push-in state
  const [showReceipt, setShowReceipt] = useState(false);
  const [serving, setServing] = useState(false);
  const [pushedIn, setPushedIn] = useState(false);
  const [addedToast, setAddedToast] = useState(false);
  const [orderNumber, setOrderNumber] = useState('0427');

  // Price animation
  const [displayedPrice, setDisplayedPrice] = useState(BASE_PRICE_EGP);
  const currentPriceRef = useRef(BASE_PRICE_EGP);

  // Mouse cursor ring state (desktop pointer only)
  const [isPointerDevice, setIsPointerDevice] = useState(false);
  const [cursorVisible, setCursorVisible] = useState(false);
  const [overJar, setOverJar] = useState(false);
  const cursorTargetRef = useRef({ x: -100, y: -100 });
  const cursorPosRef = useRef({ x: -100, y: -100 });
  const cursorElRef = useRef<HTMLDivElement | null>(null);

  const reducedMotion = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  const isFinished = stepCount >= 7 || skippedCrunch;
  const addedSteps = useMemo(
    () => PARFAIT_STEPS.slice(0, stepCount),
    [stepCount]
  );

  const exactTotalPrice = useMemo(() => {
    return (
      BASE_PRICE_EGP +
      addedSteps.reduce((acc, s) => acc + s.priceEgp, 0)
    );
  }, [addedSteps]);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  // Animate displayed price smoothly (650ms ease-out cubic)
  const animatePriceTo = useCallback(
    (target: number) => {
      if (priceRafRef.current !== null) {
        cancelAnimationFrame(priceRafRef.current);
      }
      if (reducedMotion) {
        currentPriceRef.current = target;
        setDisplayedPrice(target);
        return;
      }
      const start = currentPriceRef.current;
      const diff = target - start;
      if (Math.abs(diff) < 0.01) {
        setDisplayedPrice(target);
        return;
      }
      const duration = 650;
      const startTime = performance.now();

      const tick = (now: number) => {
        const t = Math.min(1, (now - startTime) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const val = start + diff * eased;
        currentPriceRef.current = val;
        setDisplayedPrice(val);
        if (t < 1) {
          priceRafRef.current = requestAnimationFrame(tick);
        } else {
          currentPriceRef.current = target;
          setDisplayedPrice(target);
          priceRafRef.current = null;
        }
      };
      priceRafRef.current = requestAnimationFrame(tick);
    },
    [reducedMotion]
  );

  // Measure viewport & generate jar canvas mask
  useEffect(() => {
    setJarMaskUrl(buildJarMaskDataUrl());
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    setIsPointerDevice(canHover);

    const handleResize = () => {
      const el = containerRef.current;
      const w = el ? el.clientWidth : window.innerWidth;
      const h = el ? el.clientHeight : window.innerHeight;
      setMetrics(computeStageMetrics(w, h));
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Park clip 1 on frame 0 and trigger initial reveal on loadeddata or 1.5s fallback
  useEffect(() => {
    const firstVideo = videoRefs.current[0];
    let done = false;
    const markReady = () => {
      if (done) return;
      done = true;
      if (firstVideo) {
        try {
          firstVideo.currentTime = 0;
          firstVideo.pause();
        } catch {
          // ignore
        }
      }
      setReady(true);
      window.setTimeout(() => setHasEnteredOnce(true), 120);
    };

    if (firstVideo && firstVideo.readyState >= 2) {
      markReady();
    } else if (firstVideo) {
      firstVideo.addEventListener('loadeddata', markReady, { once: true });
    }
    const fallback = window.setTimeout(markReady, 1500);
    return () => {
      window.clearTimeout(fallback);
      firstVideo?.removeEventListener('loadeddata', markReady);
    };
  }, []);

  // Smooth mouse cursor ring lerp 0.2 per frame
  useEffect(() => {
    if (!isPointerDevice) return;
    let animId = 0;
    const loop = () => {
      cursorPosRef.current.x += (cursorTargetRef.current.x - cursorPosRef.current.x) * 0.2;
      cursorPosRef.current.y += (cursorTargetRef.current.y - cursorPosRef.current.y) * 0.2;
      if (cursorElRef.current) {
        cursorElRef.current.style.transform = `translate3d(${cursorPosRef.current.x}px, ${cursorPosRef.current.y}px, 0) translate(-50%, -50%)`;
      }
      animId = requestAnimationFrame(loop);
    };
    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [isPointerDevice]);

  useEffect(() => {
    return () => {
      clearAllTimers();
      if (priceRafRef.current !== null) cancelAnimationFrame(priceRafRef.current);
    };
  }, [clearAllTimers]);

  // Execute one builder step
  const runStep = useCallback(
    (stepIdx: number) => {
      if (busy || stepIdx < 0 || stepIdx >= PARFAIT_STEPS.length) return;
      const step = PARFAIT_STEPS[stepIdx];
      const videoEl = videoRefs.current[stepIdx];

      setBusy(true);
      setIsEnjoyWord(false);
      setWordText(step.word);
      setWordColor(step.wordColor);
      setPouring(true);
      setWordVisible(true);

      const finishStep = () => {
        if (rafRef.current !== null) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
        const nextCount = stepIdx + 1;
        const nextPrice =
          BASE_PRICE_EGP +
          PARFAIT_STEPS.slice(0, nextCount).reduce((sum, s) => sum + s.priceEgp, 0);

        setStepCount(nextCount);
        setWordVisible(false);
        animatePriceTo(nextPrice);

        schedule(() => {
          setPouring(false);
        }, reducedMotion ? 10 : 180);

        if (nextCount >= PARFAIT_STEPS.length) {
          setAutoPlaying(false);
          schedule(() => {
            setShowReceipt(true);
          }, reducedMotion ? 20 : 250);
        }

        schedule(() => {
          setBusy(false);
        }, reducedMotion ? 30 : 650);
      };

      if (reducedMotion) {
        if (videoEl) {
          try {
            videoEl.currentTime = 4.0;
            videoEl.pause();
          } catch {
            // ignore
          }
        }
        setActiveVideoIdx(stepIdx);
        setPrevVideoIdx(null);
        setFadingInIdx(null);
        finishStep();
        return;
      }

      schedule(() => {
        const previous = activeVideoIdx;
        if (stepIdx > 0 && previous !== stepIdx) {
          setPrevVideoIdx(previous);
          setActiveVideoIdx(stepIdx);
          setFadingInIdx(stepIdx);
          schedule(() => {
            setPrevVideoIdx(null);
            setFadingInIdx(null);
          }, 360);
        } else {
          setActiveVideoIdx(stepIdx);
        }

        if (!videoEl) {
          schedule(finishStep, 1200);
          return;
        }

        let finished = false;
        const safeComplete = () => {
          if (finished) return;
          finished = true;
          try {
            videoEl.pause();
            if (videoEl.currentTime < 3.95 && videoEl.duration >= 4.0) {
              videoEl.currentTime = 4.0;
            }
          } catch {
            // ignore
          }
          finishStep();
        };

        try {
          videoEl.currentTime = 0;
          videoEl.playbackRate = 1.6;
        } catch {
          // ignore
        }

        const playPromise = videoEl.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            // If browser blocks play, gracefully complete after brief pause
            schedule(safeComplete, 900);
          });
        }

        const checkFrame = () => {
          if (finished) return;
          if (videoEl.currentTime >= 4.0 || videoEl.ended) {
            safeComplete();
            return;
          }
          rafRef.current = requestAnimationFrame(checkFrame);
        };
        rafRef.current = requestAnimationFrame(checkFrame);

        // Safety cap in case of slow network buffering
        schedule(safeComplete, 5200);
      }, 260);
    },
    [activeVideoIdx, animatePriceTo, busy, reducedMotion, schedule]
  );

  const handleFinishWithoutCrunch = useCallback(() => {
    if (busy || stepCount !== 6) return;
    setAutoPlaying(false);
    setSkippedCrunch(true);
    schedule(() => {
      setShowReceipt(true);
    }, reducedMotion ? 10 : 250);
  }, [busy, reducedMotion, schedule, stepCount]);

  // Place Order inside the Builder -> triggers push-in & "بالهنا"
  const handleBuilderPlaceOrder = useCallback(() => {
    if (serving) return;
    const randomNum = String(Math.floor(400 + Math.random() * 580)).padStart(4, '0');
    setOrderNumber(randomNum);
    setServing(true);
    setIsEnjoyWord(true);
    setWordText('بالهنا');
    setWordColor('#c47a90');
    setWordVisible(true);

    // Also push the custom parfait into the shopping cart so checkout is seamless
    onAddCustomParfait(
      addedSteps.map((s) => s.id),
      exactTotalPrice,
      false
    );

    schedule(() => {
      setPushedIn(true);
    }, reducedMotion ? 10 : 350);
  }, [addedSteps, exactTotalPrice, onAddCustomParfait, reducedMotion, schedule, serving]);

  const handleQuickAddToCart = useCallback(() => {
    onAddCustomParfait(
      addedSteps.map((s) => s.id),
      exactTotalPrice,
      false
    );
    setAddedToast(true);
    schedule(() => setAddedToast(false), 2200);
  }, [addedSteps, exactTotalPrice, onAddCustomParfait, schedule]);

  // Reset / Build another
  const handleReset = useCallback(() => {
    clearAllTimers();
    setAutoPlaying(false);
    setPushedIn(false);
    setServing(false);
    setShowReceipt(false);
    setWordVisible(false);
    setIsEnjoyWord(false);
    setPouring(false);
    setBusy(false);
    setSkippedCrunch(false);
    setStepCount(0);
    setPrevVideoIdx(null);
    setFadingInIdx(null);
    setActiveVideoIdx(0);
    animatePriceTo(BASE_PRICE_EGP);

    videoRefs.current.forEach((v, idx) => {
      if (!v) return;
      try {
        v.pause();
        v.currentTime = 0;
        if (idx === 0) v.currentTime = 0;
      } catch {
        // ignore
      }
    });
  }, [animatePriceTo, clearAllTimers]);

  // Autoplay loop
  useEffect(() => {
    if (!autoPlaying) return;
    if (busy) return;
    if (isFinished) {
      setAutoPlaying(false);
      return;
    }
    const id = window.setTimeout(() => {
      runStep(stepCount);
    }, 700);
    return () => window.clearTimeout(id);
  }, [autoPlaying, busy, isFinished, runStep, stepCount]);

  const handleTogglePlay = useCallback(() => {
    if (autoPlaying) {
      setAutoPlaying(false);
      return;
    }
    if (isFinished || showReceipt || serving) {
      handleReset();
      schedule(() => {
        setAutoPlaying(true);
      }, 1200);
      return;
    }
    setAutoPlaying(true);
  }, [autoPlaying, handleReset, isFinished, schedule, serving, showReceipt]);

  // Geometry derived values
  const { W, H, SW, SH, SX, SY, u, portrait, fadeMode } = metrics;
  const cx = SX + SW * JAR_CX_RATIO;
  const cy = SY + SH * 0.57;
  const arcR = Math.max(90, Math.min(SW * (JAR_CX_RATIO - 0.396) * 3.3, cx - Math.max(130, 9 * u)));
  const activeStep = !isFinished ? PARFAIT_STEPS[stepCount] : null;
  const activeIdx = Math.min(stepCount, PARFAIT_STEPS.length - 1);

  // Active icon coordinates on the arc (155° in standard Cartesian -> upper left)
  const activeAngleRad = (155 * Math.PI) / 180;
  const activeIconX = cx + arcR * Math.cos(activeAngleRad);
  const activeIconY = cy - arcR * Math.sin(activeAngleRad);
  const activeIconSize = Math.max(48, 4.4 * u);
  const inactiveIconSize = Math.max(36, 3.1 * u);

  // Keep active card nicely between active icon and jar left edge
  const jarLeftPx = SX + SW * 0.39;
  const cardLeftPx = activeIconX + activeIconSize / 2 + 1.6 * u;
  const cardMaxWidth = Math.max(195, Math.min(270, jarLeftPx - cardLeftPx - 14));

  // Receipt positioning (left of the jar in landscape, bottom-centered in portrait)
  const arcLeftPx = cx - arcR;
  const receiptLeftPx = Math.max(24, Math.min(arcLeftPx - 7 * u, jarLeftPx - 326));
  const receiptTopPx = Math.max(90, Math.min(cy - 210, H - 430));

  // Push-in transform calculation about (SW * 0.4945, SH * 0.20)
  const pushScale = portrait ? 1.35 : 1.55;
  const pivotX = SW * JAR_CX_RATIO;
  const pivotY = SH * 0.2;
  const stageTransform = pushedIn
    ? `translate(${SX}px, ${SY}px) translate(${pivotX}px, ${pivotY}px) scale(${pushScale}) translate(${-pivotX}px, ${-pivotY}px)`
    : `translate(${SX}px, ${SY}px)`;

  const counterWordTransform = pushedIn
    ? `translate(${pivotX}px, ${pivotY}px) scale(${1 / pushScale}) translate(${-pivotX}px, ${-pivotY}px)`
    : 'none';

  const previewText =
    stepCount === 0
      ? 'معاينة · برطمان فارغ'
      : PARFAIT_STEPS[Math.min(stepCount - 1, PARFAIT_STEPS.length - 1)].previewLabel;

  const currentFillTop = FILL_TOPS[Math.min(stepCount, FILL_TOPS.length - 1)];
  const mlHeightPercent = ((83.3 - currentFillTop) / 67.3) * 100;

  const counterDisplay = `${String(Math.min(stepCount + (isFinished ? 0 : 1), 7)).padStart(2, '0')}/07`;

  const nextCursorColor =
    activeStep ? activeStep.cursorFill : '#d8738c';

  return (
    <section
      id="builder"
      ref={containerRef}
      onMouseMove={(e) => {
        if (!isPointerDevice) return;
        const rect = e.currentTarget.getBoundingClientRect();
        cursorTargetRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
        if (!cursorVisible) setCursorVisible(true);
      }}
      onMouseLeave={() => {
        setCursorVisible(false);
        setOverJar(false);
      }}
      className={`relative w-full h-svh min-h-[640px] overflow-hidden select-none ${
        ready ? 'bb-ready' : ''
      } ${pouring ? 'bb-pouring' : ''}`}
      style={{
        backgroundColor: '#e4c3c8',
        ['--sw' as string]: `${SW}px`,
        ['--u' as string]: `${u}px`,
      }}
    >
      {/* ===================== STAGE (16:9 VIDEO & OVERLAYS) ===================== */}
      <div
        dir="ltr"
        className="absolute top-0 left-0 origin-top-left"
        style={{
          width: `${SW}px`,
          height: `${SH}px`,
          transform: stageTransform,
          transition: pushedIn
            ? 'transform 1.6s cubic-bezier(0.65, 0, 0.25, 1)'
            : 'transform 1.1s cubic-bezier(0.22, 0.8, 0.24, 1)',
        }}
      >
        {/* 7 Chained MAGI-2 Video Clips */}
        <div
          className={`absolute inset-0 ${
            fadeMode === 'lr' ? 'bb-fade-lr' : fadeMode === 'tb' ? 'bb-fade-tb' : ''
          }`}
        >
          {PARFAIT_STEPS.map((step, idx) => {
            const isActive = idx === activeVideoIdx;
            const isPrev = idx === prevVideoIdx;
            const isFading = idx === fadingInIdx;
            const visible = isActive || isPrev;
            const zIndex = isActive ? 2 : isPrev ? 1 : 0;

            return (
              <video
                key={step.id}
                ref={(el) => {
                  videoRefs.current[idx] = el;
                }}
                src={step.videoUrl}
                muted
                playsInline
                preload="auto"
                className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                style={{
                  zIndex,
                  opacity: visible ? 1 : 0,
                  transition: isFading ? 'opacity 0.32s linear' : 'none',
                }}
              />
            );
          })}
        </div>

        {/* Giant Ruq'ah Calligraphic Word Behind Jar (Masked by Jar Silhouette) */}
        <div
          className="absolute inset-0 pointer-events-none z-10 overflow-hidden"
          style={{
            maskImage: jarMaskUrl ? `url(${jarMaskUrl})` : undefined,
            WebkitMaskImage: jarMaskUrl ? `url(${jarMaskUrl})` : undefined,
            maskSize: '100% 100%',
            WebkitMaskSize: '100% 100%',
            maskRepeat: 'no-repeat',
            WebkitMaskRepeat: 'no-repeat',
          }}
        >
          <div
            className="w-full h-full flex items-center justify-center origin-top-left"
            style={{
              transform: counterWordTransform,
              transition: pushedIn
                ? 'transform 1.6s cubic-bezier(0.65, 0, 0.25, 1)'
                : 'transform 1.1s cubic-bezier(0.22, 0.8, 0.24, 1)',
            }}
          >
            <span
              dir="rtl"
              className="font-ruqaa font-bold whitespace-nowrap select-none"
              style={{
                fontSize: isEnjoyWord ? `${SW * 0.175}px` : `${SW * 0.135}px`,
                color: wordColor,
                letterSpacing: isEnjoyWord ? '0.08em' : '0em',
                transform: 'translateY(-14%)',
                opacity: wordVisible ? (isEnjoyWord ? 0.42 : 0.36) : 0,
                transition: 'opacity 0.45s cubic-bezier(0.22, 0.8, 0.24, 1)',
              }}
            >
              {wordText}
            </span>
          </div>
        </div>

        {/* Preview Pill centered above jar (x 49.45%, y 10.2%) */}
        <div
          dir="rtl"
          className="bb-reveal bb-fx absolute z-20 -translate-x-1/2 pointer-events-none"
          style={{
            left: `${JAR_CX_RATIO * 100}%`,
            top: '10.2%',
            transitionDelay: ready && !hasEnteredOnce ? '0.45s' : '0s',
            opacity: serving ? 0 : undefined,
          }}
        >
          <div
            className="rounded-full whitespace-nowrap font-arabic font-medium"
            style={{
              fontSize: `${Math.max(10.5, SW * 0.0074)}px`,
              backgroundColor: 'rgba(255, 255, 255, 0.58)',
              backdropFilter: 'blur(6px)',
              WebkitBackdropFilter: 'blur(6px)',
              padding: '0.45em 1.35em',
              color: 'var(--ink)',
              boxShadow: '0 4px 16px rgba(59, 37, 48, 0.06)',
            }}
          >
            {previewText}
          </div>
        </div>

        {/* ml Scale right of the jar (x 61.2%, y 16% -> height 67.3%) */}
        <div
          className="bb-reveal bb-fx absolute z-20 pointer-events-none"
          style={{
            left: '61.2%',
            top: '16%',
            height: '67.3%',
            width: `${Math.max(54, SW * 0.04)}px`,
            transitionDelay: ready && !hasEnteredOnce ? '0.55s' : '0s',
            opacity: serving ? 0 : undefined,
          }}
        >
          {/* Vertical baseline */}
          <div
            className="absolute top-0 bottom-0 left-0"
            style={{ width: '1px', backgroundColor: 'rgba(59, 37, 48, 0.18)' }}
          />
          {/* Rising fill line */}
          <div
            className="absolute bottom-0 left-0"
            style={{
              width: '1.5px',
              height: `${Math.max(0, Math.min(100, mlHeightPercent))}%`,
              backgroundColor: 'var(--ml-fill)',
              transition: 'height 0.9s var(--ease)',
            }}
          />
          {/* Ticks */}
          {[
            { label: '350 ml', top: '0%', isTop: true },
            { label: '300', top: '14.3%', isTop: false },
            { label: '200', top: '42.8%', isTop: false },
            { label: '100', top: '71.4%', isTop: false },
          ].map((tick) => (
            <div
              key={tick.label}
              className="absolute left-0 flex items-center gap-1.5 -translate-y-1/2"
              style={{ top: tick.top }}
            >
              <span
                style={{
                  width: tick.isTop ? '8px' : '5px',
                  height: '1px',
                  backgroundColor: tick.isTop
                    ? 'rgba(59, 37, 48, 0.45)'
                    : 'rgba(59, 37, 48, 0.25)',
                }}
              />
              <span
                className="font-mono-num whitespace-nowrap"
                style={{
                  fontSize: `${Math.max(9, SW * 0.0062)}px`,
                  fontWeight: tick.isTop ? 500 : 400,
                  color: tick.isTop ? 'var(--ink)' : 'var(--muted)',
                }}
              >
                {tick.label}
              </span>
            </div>
          ))}
        </div>

        {/* Layer Anatomy List (right of jar, landscape only) */}
        {!portrait && (
          <div
            className="bb-fx absolute inset-0 z-20 pointer-events-none"
            style={{ opacity: serving ? 0 : undefined }}
          >
            {addedSteps.map((layer, idx) => {
              const isNewest = idx === addedSteps.length - 1;
              return (
                <div
                  key={layer.id}
                  className="absolute flex items-center -translate-y-1/2"
                  style={{
                    left: '52%',
                    top: `${layer.layerY}%`,
                  }}
                >
                  {/* Leader line */}
                  <div
                    className="bb-line-enter shrink-0"
                    style={{
                      width: `${SW * 0.146}px`,
                      height: '1px',
                      backgroundColor: 'rgba(59, 37, 48, 0.35)',
                    }}
                  />
                  {/* Layer label */}
                  <div
                    dir="rtl"
                    className="bb-text-enter text-right"
                    style={{
                      marginLeft: `${SW * 0.012}px`,
                    }}
                  >
                    <div className="flex items-center gap-2 whitespace-nowrap">
                      <span
                        className="inline-block rounded-full shrink-0"
                        style={{
                          width: isNewest ? '9px' : '7px',
                          height: isNewest ? '9px' : '7px',
                          backgroundColor: layer.dotColor,
                          boxShadow:
                            layer.dotColor === '#ffffff'
                              ? 'inset 0 0 0 1px rgba(59,37,48,0.22)'
                              : 'none',
                        }}
                      />
                      <span
                        className="font-ruqaa font-bold"
                        style={{
                          fontSize: isNewest
                            ? `${Math.max(18, SW * 0.0175)}px`
                            : `${Math.max(15, SW * 0.0145)}px`,
                          color: 'var(--ink)',
                        }}
                      >
                        {layer.name}
                      </span>
                    </div>
                    <div
                      className="font-arabic whitespace-nowrap"
                      style={{
                        fontSize: `${Math.max(10, SW * 0.0068)}px`,
                        color: 'var(--muted)',
                        marginTop: '1px',
                      }}
                    >
                      {layer.spec}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Invisible Jar Hit-Area for Click-to-Add */}
        {!isFinished && !serving && (
          <button
            type="button"
            aria-label={activeStep ? activeStep.buttonText : 'إضافة الطبقة التالية'}
            onClick={() => runStep(stepCount)}
            onMouseEnter={() => setOverJar(true)}
            onMouseLeave={() => setOverJar(false)}
            disabled={busy}
            className="absolute z-20 bg-transparent border-0 cursor-pointer focus:outline-none"
            style={{
              left: '39.6%',
              top: '21%',
              width: '19.8%',
              height: '62.5%',
            }}
          />
        )}
      </div>

      {/* ===================== HEADER (TOP BAR) ===================== */}
      <header
        dir="rtl"
        className="absolute top-0 inset-x-0 z-40 flex items-center justify-between"
        style={{
          padding: `${Math.max(12, 1.45 * u)}px ${Math.max(16, 2.2 * u)}px`,
          gap: `${Math.max(12, 1.6 * u)}px`,
        }}
      >
        {/* Brand & Tagline */}
        <div className="flex items-center gap-5 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className="bb-reveal text-right cursor-pointer bg-transparent border-0 p-0 focus-visible:outline-2 focus-visible:outline-[#7a1d3a] rounded"
            style={{ transitionDelay: ready && !hasEnteredOnce ? '0.05s' : '0s' }}
          >
            <span
              className="font-ruqaa font-bold block whitespace-nowrap"
              style={{
                fontSize: `${Math.max(22, 1.95 * u)}px`,
                color: 'var(--ink)',
              }}
            >
              بيري بيل كريمري
            </span>
          </button>

          {!portrait && (
            <div
              className="bb-reveal bb-fx hidden xl:block font-arabic whitespace-nowrap"
              style={{
                fontSize: `${Math.max(10.5, 0.68 * u)}px`,
                color: 'var(--muted)',
                transitionDelay: ready && !hasEnteredOnce ? '0.15s' : '0s',
              }}
            >
              فاكهة طبيعية · زبادي يوناني · مذاق أصيل
            </div>
          )}
        </div>

        {/* Center 7 Step Bars (Landscape) */}
        {!portrait && (
          <nav
            aria-label="خطوات تحضير البارفيه"
            className="bb-reveal bb-fx hidden lg:flex items-start"
            style={{
              gap: `${Math.max(8, 0.9 * u)}px`,
              transitionDelay: ready && !hasEnteredOnce ? '0.25s' : '0s',
            }}
          >
            {PARFAIT_STEPS.map((step, idx) => {
              const isDone = idx < stepCount;
              const isCurrent = !isFinished && idx === stepCount;
              return (
                <div
                  key={step.id}
                  style={{ width: `${Math.max(50, 4.7 * u)}px` }}
                  className="flex flex-col gap-1.5"
                >
                  <div
                    className="w-full overflow-hidden rounded-full"
                    style={{
                      height: '2px',
                      backgroundColor: isCurrent
                        ? 'var(--current-bar)'
                        : 'rgba(59, 37, 48, 0.16)',
                    }}
                  >
                    <div
                      className="h-full"
                      style={{
                        width: '100%',
                        backgroundImage: 'linear-gradient(to right, var(--accent), var(--accent))',
                        backgroundRepeat: 'no-repeat',
                        backgroundSize: isDone ? '100% 100%' : '0% 100%',
                        transition: 'background-size 0.8s var(--ease)',
                      }}
                    />
                  </div>
                  <div
                    className="flex items-center justify-between gap-1 whitespace-nowrap"
                    style={{
                      fontSize: `${Math.max(9.5, 0.62 * u)}px`,
                      color: isCurrent ? 'var(--ink)' : 'var(--muted)',
                      fontWeight: isCurrent ? 600 : 400,
                    }}
                  >
                    <span className="font-mono-num">{step.shortCode}</span>
                    <span className="font-arabic truncate">{step.barLabel}</span>
                  </div>
                </div>
              );
            })}
          </nav>
        )}

        {/* Right Controls: Counter, Price, Play/Reset, Shop Jump, Cart */}
        <div
          className="bb-reveal flex items-center shrink-0"
          style={{
            gap: `${Math.max(8, 1.15 * u)}px`,
            transitionDelay: ready && !hasEnteredOnce ? '0.3s' : '0s',
          }}
        >
          {!portrait && (
            <span
              className="bb-fx font-mono-num hidden sm:inline whitespace-nowrap"
              style={{
                fontSize: `${Math.max(11, 0.82 * u)}px`,
                color: 'var(--muted)',
              }}
            >
              {counterDisplay}
            </span>
          )}

          {/* Live EGP Price */}
          <div
            className="font-ruqaa font-bold tabular-nums whitespace-nowrap flex items-baseline gap-1"
            style={{
              fontSize: `${Math.max(22, 2.0 * u)}px`,
              color: 'var(--price)',
            }}
          >
            <span>{Math.round(displayedPrice)}</span>
            <span
              className="font-arabic font-semibold"
              style={{ fontSize: '0.52em' }}
            >
              ج.م
            </span>
          </div>

          {/* Play / Autoplay */}
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label={autoPlaying ? 'إيقاف التشغيل التلقائي' : 'تشغيل تلقائي للخطوات'}
            title={autoPlaying ? 'إيقاف التشغيل التلقائي' : 'تشغيل تلقائي'}
            className="bb-round-btn flex items-center justify-center rounded-full cursor-pointer border-0 focus-visible:outline-2 focus-visible:outline-[#7a1d3a]"
            style={{
              width: `${Math.max(36, 2.9 * u)}px`,
              height: `${Math.max(36, 2.9 * u)}px`,
              backgroundColor: 'rgba(255, 255, 255, 0.64)',
              backdropFilter: 'blur(8px)',
              boxShadow: '0 6px 18px rgba(59, 37, 48, 0.08)',
              color: 'var(--ink)',
            }}
          >
            {autoPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>

          {/* Reset */}
          <button
            type="button"
            onClick={handleReset}
            aria-label="إعادة البدء من برطمان فارغ"
            title="إعادة البدء"
            className="bb-round-btn flex items-center justify-center rounded-full cursor-pointer border-0 focus-visible:outline-2 focus-visible:outline-[#7a1d3a]"
            style={{
              width: `${Math.max(36, 2.9 * u)}px`,
              height: `${Math.max(36, 2.9 * u)}px`,
              backgroundColor: 'rgba(255, 255, 255, 0.64)',
              backdropFilter: 'blur(8px)',
              boxShadow: '0 6px 18px rgba(59, 37, 48, 0.08)',
              color: 'var(--ink)',
            }}
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Shop Link */}
          <button
            type="button"
            onClick={onScrollToShop}
            className="bb-fx hidden sm:inline-flex items-center gap-1.5 text-sm font-medium px-3.5 py-2 rounded-full cursor-pointer border-0 transition-colors whitespace-nowrap shrink-0"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.56)',
              color: 'var(--ink)',
              backdropFilter: 'blur(8px)',
            }}
          >
            <span>المتجر</span>
          </button>

          {/* Cart Button */}
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`سلة التسوق (${cartCount})`}
            className="bb-round-btn relative flex items-center justify-center gap-1.5 rounded-full cursor-pointer border-0 px-3.5 whitespace-nowrap shrink-0"
            style={{
              height: `${Math.max(36, 2.9 * u)}px`,
              backgroundColor: 'var(--dark)',
              color: '#ffffff',
              boxShadow: '0 8px 20px rgba(42, 24, 32, 0.16)',
            }}
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="text-xs font-medium hidden md:inline">السلة</span>
            {cartCount > 0 && (
              <span
                className="font-mono-num text-[11px] font-semibold px-1.5 py-0.5 rounded-full leading-none"
                style={{ backgroundColor: 'var(--addon)', color: '#fff' }}
              >
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* ===================== ARC STEPPER (LANDSCAPE LEFT OF JAR) ===================== */}
      {!portrait && !isFinished && (
        <div
          dir="ltr"
          className="bb-fx absolute inset-0 z-30 pointer-events-none"
        >
          {/* Thin left-half circle outline */}
          <div
            className="absolute rounded-full pointer-events-none"
            style={{
              width: `${arcR * 2}px`,
              height: `${arcR * 2}px`,
              left: `${cx - arcR}px`,
              top: `${cy - arcR}px`,
              border: '1px solid rgba(59, 37, 48, 0.22)',
              clipPath: 'inset(0 50% 0 0)',
            }}
          />

          {/* 7 Ingredient Icons positioned on the arc */}
          {PARFAIT_STEPS.map((step, idx) => {
            const diff = idx - activeIdx;
            const deg = 155 + diff * 18;
            const rad = (deg * Math.PI) / 180;
            const x = cx + arcR * Math.cos(rad);
            const y = cy - arcR * Math.sin(rad);

            const isPast = idx < activeIdx;
            const isActive = idx === activeIdx;
            const clippedTop = y < Math.max(84, 7 * u);
            const outOfWindow = diff < -2 || diff > 3 || clippedTop;
            const size = isActive ? activeIconSize : inactiveIconSize;

            return (
              <div
                key={step.id}
                className="absolute top-0 left-0 flex items-center"
                style={{
                  transform: `translate3d(${x - size / 2}px, ${y - size / 2}px, 0)`,
                  opacity: outOfWindow ? 0 : isPast ? 0.52 : 1,
                  pointerEvents: isActive && !outOfWindow && !pouring ? 'auto' : 'none',
                  transition: hasEnteredOnce
                    ? 'transform 0.9s var(--ease), opacity 0.6s var(--ease)'
                    : 'none',
                }}
              >
                <button
                  type="button"
                  disabled={!isActive || busy}
                  onClick={() => isActive && runStep(stepCount)}
                  aria-label={step.name}
                  className="flex items-center justify-center rounded-full border-0 shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#7a1d3a]"
                  style={{
                    width: `${size}px`,
                    height: `${size}px`,
                    backgroundColor: isActive
                      ? 'var(--accent)'
                      : isPast
                        ? '#ffffff'
                        : '#f6dfe6',
                    color: isActive ? '#ffffff' : 'var(--ink)',
                    boxShadow: isActive
                      ? `0 0 0 ${0.7 * u}px rgba(216,115,140,0.18), 0 0 ${3 * u}px rgba(216,115,140,0.45)`
                      : `0 0 0 ${0.45 * u}px rgba(255,255,255,0.72)`,
                    transition: hasEnteredOnce
                      ? 'width 0.9s var(--ease), height 0.9s var(--ease), background-color 0.6s var(--ease), box-shadow 0.6s var(--ease)'
                      : 'none',
                  }}
                >
                  <StepIcon
                    id={step.id}
                    className={isActive ? 'w-6 h-6' : 'w-4 h-4'}
                  />
                </button>

                {/* Label to the right of inactive icons */}
                {!isActive && (
                  <span
                    dir="rtl"
                    className="font-ruqaa whitespace-nowrap pointer-events-none"
                    style={{
                      marginLeft: `${Math.max(10, 1.1 * u)}px`,
                      fontSize: `${Math.max(15, 1.3 * u)}px`,
                      color: 'rgba(59, 37, 48, 0.66)',
                    }}
                  >
                    {step.name}
                  </span>
                )}
              </div>
            );
          })}

          {/* Active Card next to active icon */}
          {activeStep && (
            <div
              dir="rtl"
              className="bb-reveal absolute pointer-events-auto text-right"
              style={{
                left: `${cardLeftPx}px`,
                top: `${activeIconY}px`,
                transform: 'translateY(-50%)',
                maxWidth: `${cardMaxWidth}px`,
                transitionDelay: ready && !hasEnteredOnce ? '0.5s' : '0s',
              }}
            >
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className="inline-block rounded-full shrink-0"
                  style={{
                    width: '8px',
                    height: '8px',
                    backgroundColor: 'var(--title-dot)',
                  }}
                />
                <h1
                  className="font-ruqaa font-bold m-0"
                  style={{
                    fontSize: `${Math.max(26, 2.25 * u)}px`,
                    color: 'var(--ink)',
                  }}
                >
                  {activeStep.name}
                </h1>
                {activeStep.optional && (
                  <span
                    className="text-[11px] font-medium px-2 py-0.5 rounded-full"
                    style={{
                      border: '1px solid rgba(59, 37, 48, 0.28)',
                      color: 'var(--muted)',
                    }}
                  >
                    اختياري
                  </span>
                )}
              </div>

              <p
                className="font-arabic mt-1 mb-3.5"
                style={{
                  fontSize: `${Math.max(11.5, 0.8 * u)}px`,
                  color: 'var(--muted)',
                }}
              >
                {activeStep.spec}
              </p>

              <div className="flex flex-col items-start gap-2.5">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => runStep(stepCount)}
                  className="bb-btn-pill inline-flex items-center gap-2.5 rounded-full border-0 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#7a1d3a]"
                  style={{
                    backgroundColor: 'var(--dark)',
                    color: '#ffffff',
                    padding: '0.68em 1.25em',
                    fontSize: `${Math.max(12.5, 0.92 * u)}px`,
                    fontWeight: 500,
                    boxShadow: '0 8px 22px rgba(42, 24, 32, 0.18)',
                  }}
                >
                  <span>{activeStep.buttonText}</span>
                  <span
                    className="font-arabic tabular-nums rounded-full px-2 py-0.5 font-semibold"
                    style={{
                      fontSize: '0.82em',
                      backgroundColor: 'var(--addon)',
                      color: '#ffffff',
                    }}
                  >
                    + {activeStep.priceEgp} ج.م
                  </span>
                </button>

                {activeStep.optional && (
                  <button
                    type="button"
                    onClick={handleFinishWithoutCrunch}
                    className="bg-transparent border-0 p-0 text-xs font-medium underline underline-offset-4 cursor-pointer"
                    style={{ color: 'var(--ink)', opacity: 0.78 }}
                  >
                    إنهاء بدون الكرانش ←
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===================== PORTRAIT STEPPER & CARD ===================== */}
      {portrait && !isFinished && (
        <div className="bb-fx absolute inset-0 z-30 pointer-events-none">
          {/* Horizontal icon row centered under jar at 93% of stage height */}
          <div
            dir="ltr"
            className="absolute inset-x-0 flex items-center justify-center pointer-events-auto"
            style={{
              top: `${SY + SH * 0.93}px`,
              transform: 'translateY(-50%)',
              gap: `${Math.max(10, 2.2 * u)}px`,
            }}
          >
            {PARFAIT_STEPS.map((step, idx) => {
              const isPast = idx < activeIdx;
              const isActive = idx === activeIdx;
              const size = isActive ? 46 : 34;
              return (
                <button
                  key={step.id}
                  type="button"
                  disabled={!isActive || busy}
                  onClick={() => isActive && runStep(stepCount)}
                  aria-label={step.name}
                  className="flex items-center justify-center rounded-full border-0 shrink-0 cursor-pointer"
                  style={{
                    width: `${size}px`,
                    height: `${size}px`,
                    backgroundColor: isActive
                      ? 'var(--accent)'
                      : isPast
                        ? '#ffffff'
                        : '#f6dfe6',
                    color: isActive ? '#ffffff' : 'var(--ink)',
                    opacity: isPast ? 0.55 : 1,
                    boxShadow: isActive
                      ? '0 0 0 6px rgba(216,115,140,0.2), 0 0 20px rgba(216,115,140,0.45)'
                      : '0 0 0 3px rgba(255,255,255,0.7)',
                    transition: 'all 0.5s var(--ease)',
                  }}
                >
                  <StepIcon id={step.id} className={isActive ? 'w-5 h-5' : 'w-4 h-4'} />
                </button>
              );
            })}
          </div>

          {/* Centered active card under icon row */}
          {activeStep && (
            <div
              dir="rtl"
              className="absolute pointer-events-auto text-center px-[5vw] inset-x-0"
              style={{ top: `${SY + SH * 0.93 + 38}px` }}
            >
              <div className="flex items-center justify-center gap-2">
                <span
                  className="inline-block w-2 h-2 rounded-full"
                  style={{ backgroundColor: 'var(--title-dot)' }}
                />
                <h1 className="font-ruqaa font-bold text-2xl m-0" style={{ color: 'var(--ink)' }}>
                  {activeStep.name}
                </h1>
                {activeStep.optional && (
                  <span
                    className="text-[10px] px-2 py-0.5 rounded-full"
                    style={{ border: '1px solid rgba(59,37,48,0.28)', color: 'var(--muted)' }}
                  >
                    اختياري
                  </span>
                )}
              </div>
              <p className="text-xs mt-1 mb-3" style={{ color: 'var(--muted)' }}>
                {activeStep.spec}
              </p>
              <div className="flex flex-col items-center gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => runStep(stepCount)}
                  className="bb-btn-pill inline-flex items-center gap-2.5 rounded-full border-0 cursor-pointer px-5 py-2.5 text-sm font-medium text-white"
                  style={{ backgroundColor: 'var(--dark)' }}
                >
                  <span>{activeStep.buttonText}</span>
                  <span
                    className="text-xs font-semibold px-2 py-0.5 rounded-full tabular-nums"
                    style={{ backgroundColor: 'var(--addon)' }}
                  >
                    + {activeStep.priceEgp} ج.م
                  </span>
                </button>
                {activeStep.optional && (
                  <button
                    type="button"
                    onClick={handleFinishWithoutCrunch}
                    className="bg-transparent border-0 text-xs underline underline-offset-4 cursor-pointer"
                    style={{ color: 'var(--ink)' }}
                  >
                    إنهاء بدون الكرانش ←
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Portrait bottom 7 progress bars */}
          <div
            className="absolute inset-x-4 bottom-3.5 grid grid-cols-7 gap-1.5"
            aria-label="تقدم الخطوات"
          >
            {PARFAIT_STEPS.map((s, idx) => {
              const isDone = idx < stepCount;
              const isCurrent = idx === stepCount;
              return (
                <div
                  key={s.id}
                  className="h-[2.5px] rounded-full overflow-hidden"
                  style={{
                    backgroundColor: isCurrent
                      ? 'var(--current-bar)'
                      : 'rgba(59, 37, 48, 0.16)',
                  }}
                >
                  <div
                    className="h-full"
                    style={{
                      width: isDone ? '100%' : '0%',
                      backgroundColor: 'var(--accent)',
                      transition: 'width 0.7s var(--ease)',
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ===================== RECEIPT & SERVING CARD ===================== */}
      <div
        dir="rtl"
        className="absolute z-30"
        style={
          portrait
            ? {
                left: '50%',
                bottom: '18px',
                width: 'min(330px, calc(100vw - 32px))',
                transform: showReceipt
                  ? 'translate(-50%, 0)'
                  : 'translate(-50%, 40px)',
                opacity: showReceipt ? 1 : 0,
                pointerEvents: showReceipt ? 'auto' : 'none',
                transition: 'opacity 0.6s var(--ease), transform 0.8s var(--ease)',
              }
            : {
                left: `${receiptLeftPx}px`,
                top: `${receiptTopPx}px`,
                width: '316px',
                transform: showReceipt ? 'translateX(0)' : 'translateX(-40px)',
                opacity: showReceipt ? 1 : 0,
                pointerEvents: showReceipt ? 'auto' : 'none',
                transition: 'opacity 0.6s var(--ease), transform 0.8s var(--ease)',
              }
        }
      >
        <div
          className="rounded-[14px] overflow-hidden"
          style={{
            backgroundColor: 'rgba(255, 250, 251, 0.93)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            padding: '22px 22px 18px',
            boxShadow: '0 24px 60px rgba(59, 37, 48, 0.14)',
          }}
        >
          {!serving ? (
            <div className="transition-opacity duration-500">
              <div
                className="text-[11px] font-medium tracking-wide"
                style={{ color: 'var(--muted)' }}
              >
                ملخص الطلب
              </div>
              <h2
                className="font-ruqaa font-bold text-[28px] mt-1 mb-3.5"
                style={{ color: 'var(--ink)' }}
              >
                بارفيتك، كما صممتها.
              </h2>

              <div
                className="divide-y text-[12px] font-arabic"
                style={{ borderColor: 'rgba(59, 37, 48, 0.1)' }}
              >
                <div className="flex items-center justify-between py-1.5">
                  <span style={{ color: 'var(--ink)' }}>برطمان زجاجي · ٣٥٠ مل (الأساس)</span>
                  <span className="tabular-nums font-medium" style={{ color: 'var(--ink)' }}>
                    {formatEgp(BASE_PRICE_EGP)}
                  </span>
                </div>
                {addedSteps.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between py-1.5"
                    style={{ borderColor: 'rgba(59, 37, 48, 0.08)' }}
                  >
                    <span className="flex items-center gap-1.5" style={{ color: 'var(--ink)' }}>
                      <span
                        className="inline-block w-2 h-2 rounded-full shrink-0"
                        style={{
                          backgroundColor: s.dotColor,
                          boxShadow:
                            s.dotColor === '#ffffff'
                              ? 'inset 0 0 0 1px rgba(59,37,48,0.22)'
                              : 'none',
                        }}
                      />
                      {s.name}
                    </span>
                    <span className="tabular-nums" style={{ color: 'var(--muted)' }}>
                      + {formatEgp(s.priceEgp)}
                    </span>
                  </div>
                ))}
              </div>

              <div
                className="flex items-baseline justify-between mt-3 pt-3 mb-4"
                style={{ borderTop: '1px solid rgba(59, 37, 48, 0.14)' }}
              >
                <span className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>
                  الإجمالي
                </span>
                <span
                  className="font-ruqaa font-bold text-[30px] tabular-nums"
                  style={{ color: 'var(--price)' }}
                >
                  {formatEgp(exactTotalPrice)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleBuilderPlaceOrder}
                className="bb-btn-pill w-full py-3 px-5 rounded-full border-0 cursor-pointer text-sm font-semibold text-white"
                style={{ backgroundColor: 'var(--dark)' }}
              >
                تأكيد الطلب ←
              </button>

              <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={handleQuickAddToCart}
                  className="bg-transparent border-0 p-0 font-medium cursor-pointer underline underline-offset-4 flex items-center gap-1"
                  style={{ color: 'var(--price)' }}
                >
                  {addedToast ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      تمت الإضافة للسلة
                    </>
                  ) : (
                    'أضف للسلة وتابع التسوق'
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="bg-transparent border-0 p-0 cursor-pointer"
                  style={{ color: 'var(--muted)' }}
                >
                  إعادة البناء ↺
                </button>
              </div>
            </div>
          ) : (
            <div className="transition-opacity duration-500">
              <div
                className="font-mono-num text-[11px] tracking-wider"
                style={{ color: 'var(--muted)' }}
              >
                طلب #{orderNumber}
              </div>
              <h2
                className="font-ruqaa font-bold text-[30px] mt-1 mb-2"
                style={{ color: 'var(--ink)' }}
              >
                جاري التجهيز…
              </h2>
              <p
                className="text-xs leading-relaxed mb-4"
                style={{ color: 'var(--muted)' }}
              >
                يتم الآن تجهيز طبقات البارفيه الخاصة بك في الكاونتر بنفس الترتيب الذي اخترته، وأُضيفت تلقائياً لسلتك لإتمام الدفع.
              </p>

              {/* 2px progress bar fills in 3.2s */}
              <div
                className="w-full h-[2px] rounded-full overflow-hidden mb-5"
                style={{ backgroundColor: 'rgba(59, 37, 48, 0.14)' }}
              >
                <div
                  className="bb-serving-bar h-full w-full"
                  style={{ backgroundColor: 'var(--accent)' }}
                />
              </div>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={onOpenCart}
                  className="bb-btn-pill w-full py-2.5 px-4 rounded-full border-0 cursor-pointer text-sm font-semibold text-white"
                  style={{ backgroundColor: 'var(--dark)' }}
                >
                  إتمام الدفع بالجنيه المصري ←
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="w-full py-2 px-4 rounded-full bg-transparent cursor-pointer text-xs font-medium"
                  style={{
                    border: '1px solid rgba(59, 37, 48, 0.2)',
                    color: 'var(--ink)',
                  }}
                >
                  اصنع بارفيه أخرى ↺
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ===================== BOTTOM SHOP DISCOVERY CUE ===================== */}
      {!portrait && !serving && (
        <div
          className="bb-fx absolute bottom-5 left-1/2 -translate-x-1/2 z-30"
          style={{ opacity: showReceipt ? 0.9 : 0.85 }}
        >
          <button
            type="button"
            onClick={onScrollToShop}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border-0 cursor-pointer text-xs font-medium transition-transform hover:-translate-y-0.5"
            style={{
              backgroundColor: 'rgba(255, 250, 251, 0.72)',
              backdropFilter: 'blur(8px)',
              color: 'var(--ink)',
              boxShadow: '0 6px 20px rgba(59, 37, 48, 0.08)',
            }}
          >
            <span>تصفح باقي منتجات بيري بيل بالأسعار المصرية</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* ===================== CUSTOM MOUSE CURSOR RING ===================== */}
      {isPointerDevice && (
        <div
          ref={cursorElRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-50 rounded-full"
          style={{
            width: overJar && !pouring && !isFinished ? '58px' : '34px',
            height: overJar && !pouring && !isFinished ? '58px' : '34px',
            border:
              overJar && !pouring && !isFinished
                ? '1.5px solid transparent'
                : '1.5px solid rgba(59, 37, 48, 0.52)',
            backgroundColor:
              overJar && !pouring && !isFinished ? nextCursorColor : 'transparent',
            opacity: cursorVisible ? (overJar && !pouring && !isFinished ? 0.9 : 0.85) : 0,
            transition:
              'width 0.28s var(--ease), height 0.28s var(--ease), background-color 0.28s var(--ease), opacity 0.22s var(--ease)',
          }}
        />
      )}
    </section>
  );
};
