"use client";

import { useEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useIsDesktopPointer } from "@/hooks/useIsDesktopPointer";

/**
 * Animated Footer
 *
 * A cinematic, reveal-on-scroll footer: two source images are re-drawn as
 * live ASCII art on <canvas>, light up in little clusters around the cursor,
 * and drift with a soft parallax. When the footer scrolls into view the
 * display headings unmask character-by-character, the links and copy slide
 * up behind masks, and the ASCII "hands" glide in from the edges.
 */

export interface AnimatedFooterLink {
  label: string;
  href: string;
}

export interface AnimatedFooterProps {
  /** The large display words along the bottom edge. Defaults to ["MANIKANDAN"]. */
  headingLines?: string[];
  /** Left image URL, sampled into ASCII art. Must be same-origin or CORS-enabled. */
  leftImage?: string;
  /** Right image URL, sampled into ASCII art. Must be same-origin or CORS-enabled. */
  rightImage?: string;

  /** Footer background color. Defaults to "#0C0C0C". */
  background?: string;
  /** Text color for links, copy and headings. Defaults to "#D7E2EA". */
  textColor?: string;

  /** Character ramp, ordered dark → light, used to render the ASCII art. */
  asciiChars?: string;
  /** Color of the ASCII glyphs. Defaults to "#803500". */
  charColor?: string;
  /** Fill color of a highlighted (hovered) cell. Defaults to "#ff6a00". */
  hoverColor?: string;
  /** Glyph color inside a highlighted cell. Defaults to "#0f0f0f". */
  hoverCharColor?: string;
  /** Number of columns each image is sampled to. Defaults to 80. */
  columns?: number;
  /** Pixel size of each ASCII cell. Defaults to 20. */
  cellSize?: number;
  /** Font size (px) of the ASCII glyphs. Defaults to 18. */
  fontSize?: number;

  /** Pointer parallax strength in px; set to 0 to disable. Defaults to 20. */
  parallaxStrength?: number;
  /** Cursor influence radius, in cells, for the hover highlight. Defaults to 8. */
  hoverRadius?: number;

  /** Play the reveal when the footer scrolls into view (else it shows immediately). Defaults to true. */
  revealOnScroll?: boolean;
  /**
   * Controlled reveal. When set, the footer ignores its own scroll observer and
   * plays in (`true`) / out (`false`) to match this value.
   */
  revealed?: boolean;

  /** Extra class names for the root element. */
  className?: string;
}

const DEFAULT_ASCII_CHARS = "........:::=+xX#0369";

const HIGHLIGHT_LIFETIME = 300; // ms a hovered cell stays lit
const CLUSTER_SIZE = 10; // max cells a hover ripple spreads across
const PARALLAX_EASE = 0.05;

interface Cell {
  col: number;
  row: number;
  char: string;
  highlightEndTime: number;
}

interface Hand {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  baseCanvas: HTMLCanvasElement;
  cells: Map<string, Cell>;
  cellList: Cell[];
  litCells: Set<Cell>;
  needsRedraw: boolean;
  rows: number;
  columns: number;
  cellSize: number;
  baselineOffset: number;
  direction: 1 | -1; // slide-in direction for the reveal curtain
}

/** Build the ASCII cell grid for one image by sampling its brightness. */
function buildHandCells(
  image: HTMLImageElement,
  columns: number,
  asciiChars: string,
): { rows: number; cells: Map<string, Cell> } {
  const rows = Math.max(
    1,
    Math.round(columns / (image.naturalWidth / image.naturalHeight || 1)),
  );

  const sampler = document.createElement("canvas");
  sampler.width = columns;
  sampler.height = rows;
  const sampleCtx = sampler.getContext("2d");
  const cells = new Map<string, Cell>();
  if (!sampleCtx) return { rows, cells };

  sampleCtx.drawImage(image, 0, 0, columns, rows);
  const pixels = sampleCtx.getImageData(0, 0, columns, rows).data;
  const backgroundCharIndex = asciiChars.lastIndexOf(".");

  // 1. Detect if alpha channel exists
  let hasAlphaChannel = false;
  for (let i = 3; i < pixels.length; i += 4) {
    if (pixels[i] < 255) {
      hasAlphaChannel = true;
      break;
    }
  }

  // 2. Check corner brightness
  const corners = [
    0,
    (columns - 1) * 4,
    ((rows - 1) * columns) * 4,
    ((rows - 1) * columns + columns - 1) * 4,
  ];
  let cornerSum = 0;
  for (const c of corners) {
    cornerSum += (pixels[c] * 0.299 + pixels[c + 1] * 0.587 + pixels[c + 2] * 0.114) / 255;
  }
  const avgCornerBrightness = cornerSum / corners.length;
  const isDarkBackground = avgCornerBrightness < 0.4;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const offset = (row * columns + col) * 4;
      const r = pixels[offset];
      const g = pixels[offset + 1];
      const b = pixels[offset + 2];
      const a = pixels[offset + 3];

      // Skip transparent background pixels
      if (a < 50) continue;

      const brightness = (r * 0.299 + g * 0.587 + b * 0.114) / 255;

      // Extract subject (hand) intensity correctly
      const intensity = hasAlphaChannel ? brightness : (isDarkBackground ? brightness : 1 - brightness);

      const charIndex = Math.min(
        asciiChars.length - 1,
        Math.floor(intensity * asciiChars.length),
      );

      if (charIndex <= backgroundCharIndex) continue;

      cells.set(`${col},${row}`, {
        col,
        row,
        char: asciiChars[charIndex],
        highlightEndTime: 0,
      });
    }
  }

  return { rows, cells };
}

/** Light up a wandering cluster of cells starting from `startCell`. */
function highlightCluster(hand: Hand, startCell: Cell, now: number) {
  startCell.highlightEndTime = now + HIGHLIGHT_LIFETIME;
  hand.litCells.add(startCell);

  const steps = Math.floor(Math.random() * CLUSTER_SIZE) + 1;
  const litCells = [startCell];
  let current = startCell;

  for (let step = 0; step < steps; step++) {
    const neighbours: Cell[] = [];
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        const neighbour = hand.cells.get(`${current.col + dx},${current.row + dy}`);
        if (neighbour && !litCells.includes(neighbour)) neighbours.push(neighbour);
      }
    }
    if (neighbours.length === 0) break;

    const next = neighbours[Math.floor(Math.random() * neighbours.length)];
    next.highlightEndTime = now + HIGHLIGHT_LIFETIME + step * 10;
    hand.litCells.add(next);
    litCells.push(next);
    current = next;
  }

  hand.needsRedraw = true;
}

/** Nearest scrollable ancestor — used as the reveal's IntersectionObserver root. */
function getScrollParent(node: HTMLElement | null): HTMLElement | null {
  let el = node?.parentElement ?? null;
  while (el) {
    const overflowY = getComputedStyle(el).overflowY;
    if (overflowY === "auto" || overflowY === "scroll" || overflowY === "overlay") return el;
    el = el.parentElement;
  }
  return null;
}

export function AnimatedFooter({
  headingLines = ["MANIKANDAN"],
  leftImage = "/animated-footer/left-image.png",
  rightImage = "/animated-footer/right-image.png",
  background,
  textColor,
  charColor,
  hoverColor,
  hoverCharColor,
  asciiChars = DEFAULT_ASCII_CHARS,
  columns = 80,
  cellSize = 20,
  fontSize = 18,
  parallaxStrength = 20,
  hoverRadius = 8,
  revealOnScroll = true,
  revealed,
  className,
}: AnimatedFooterProps) {
  const rootRef = useRef<HTMLElement>(null);
  const leftWrapRef = useRef<HTMLDivElement>(null);
  const rightWrapRef = useRef<HTMLDivElement>(null);
  const leftCanvasRef = useRef<HTMLCanvasElement>(null);
  const rightCanvasRef = useRef<HTMLCanvasElement>(null);

  const animateInRef = useRef<() => void>(() => {});
  const animateOutRef = useRef<() => void>(() => {});
  const prefersReducedMotion = usePrefersReducedMotion();
  const isDesktopPointer = useIsDesktopPointer();

  let isDark = true;
  try {
    const { resolvedTheme } = useTheme();
    isDark = resolvedTheme === "dark" || resolvedTheme === undefined;
  } catch {
    isDark = true;
  }

  const cc = charColor ?? (isDark ? "#803500" : "#e6b093");
  const hc = hoverColor ?? "#ff6a00";
  const hcc = hoverCharColor ?? (isDark ? "#0f0f0f" : "#ffffff");

  const liveRef = useRef({ charColor: cc, hoverColor: hc, hoverCharColor: hcc, parallaxStrength, hoverRadius });
  useEffect(() => {
    liveRef.current = { charColor: cc, hoverColor: hc, hoverCharColor: hcc, parallaxStrength, hoverRadius };
  }, [cc, hc, hcc, parallaxStrength, hoverRadius]);

  const sig = useMemo(
    () =>
      JSON.stringify({
        leftImage,
        rightImage,
        columns,
        cellSize,
        fontSize,
        asciiChars,
        revealOnScroll,
        headingLines,
        cc,
        prefersReducedMotion,
        isDesktopPointer,
      }),
    [
      leftImage,
      rightImage,
      columns,
      cellSize,
      fontSize,
      asciiChars,
      revealOnScroll,
      headingLines,
      cc,
      prefersReducedMotion,
      isDesktopPointer,
    ],
  );

  useEffect(() => {
    const root = rootRef.current;
    const leftWrap = leftWrapRef.current;
    const rightWrap = rightWrapRef.current;
    if (!root || !leftWrap || !rightWrap) return;

    let isCancelled = false;
    const hands: Hand[] = [];
    const wrappers = [leftWrap, rightWrap];
    const allowInteractiveMotion = isDesktopPointer && !prefersReducedMotion;

    const pointer = { x: 0, y: 0 };
    const drift = { x: 0, y: 0 };
    const curtain = { offset: revealOnScroll && !prefersReducedMotion ? 125 : 0 };

    const applyWrapperTransform = () => {
      const strength = allowInteractiveMotion ? liveRef.current.parallaxStrength : 0;
      const scale = 1 + (strength * 2) / 200;

      wrappers.forEach((wrapper, i) => {
        const dir = i === 0 ? 1 : -1;
        const revealX = i === 0 ? -curtain.offset : curtain.offset;
        const x = drift.x * dir || 0;
        const y = -drift.y || 0;
        wrapper.style.transform = `translateX(${revealX}%) translate(${x}px, ${y}px) scale(${scale})`;
      });
    };

    // ── ASCII hands ──────────────────────────────────────────────────────
    const setupHand = (
      image: HTMLImageElement,
      canvas: HTMLCanvasElement,
      direction: 1 | -1,
    ) => {
      if (isCancelled) return;
      const { rows, cells } = buildHandCells(image, columns, asciiChars);
      if (cells.size === 0) return;

      const dpr = isDesktopPointer ? Math.min(window.devicePixelRatio || 1, 2) : 1;
      const width = columns * cellSize * dpr;
      const height = rows * cellSize * dpr;
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = `${fontSize}px monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";

      const metrics = ctx.measureText("X");
      const glyphHeight = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent;
      const baselineOffset = cellSize / 2 + glyphHeight / 2 - metrics.actualBoundingBoxDescent;

      // Pre-render static unhighlighted ASCII glyphs onto an offscreen canvas once
      const baseCanvas = document.createElement("canvas");
      baseCanvas.width = width;
      baseCanvas.height = height;
      const baseCtx = baseCanvas.getContext("2d");
      if (!baseCtx) return;
      baseCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      baseCtx.font = `${fontSize}px monospace`;
      baseCtx.textAlign = "center";
      baseCtx.textBaseline = "alphabetic";
      baseCtx.fillStyle = liveRef.current.charColor;

      const cellList = [...cells.values()];
      for (const cell of cellList) {
        baseCtx.fillText(
          cell.char,
          cell.col * cellSize + cellSize / 2,
          cell.row * cellSize + baselineOffset,
        );
      }

      // Initial draw to visible canvas
      ctx.clearRect(0, 0, columns * cellSize, rows * cellSize);
      ctx.drawImage(baseCanvas, 0, 0, columns * cellSize, rows * cellSize);

      hands.push({
        canvas,
        ctx,
        baseCanvas,
        cells,
        cellList,
        litCells: new Set<Cell>(),
        needsRedraw: false,
        rows,
        columns,
        cellSize,
        baselineOffset,
        direction,
      });
    };

    const loadHand = (src: string, canvas: HTMLCanvasElement, direction: 1 | -1) => {
      if (!src) return;
      const image = new Image();
      let initialized = false;
      const init = () => {
        if (initialized || isCancelled) return;
        initialized = true;
        setupHand(image, canvas, direction);
      };
      image.onload = init;
      image.src = src;
      if (image.complete && image.naturalWidth) init();
    };
    if (leftCanvasRef.current) loadHand(leftImage, leftCanvasRef.current, 1);
    if (rightCanvasRef.current) loadHand(rightImage, rightCanvasRef.current, -1);

    const renderHand = (hand: Hand, now: number): boolean => {
      if (hand.litCells.size === 0 && !hand.needsRedraw) return false;

      const { ctx, baseCanvas, litCells, cellSize: cs, baselineOffset, columns: cols, rows } = hand;
      const { hoverColor: hc, hoverCharColor: hcc } = liveRef.current;

      for (const cell of litCells) {
        if (cell.highlightEndTime <= now) {
          litCells.delete(cell);
        }
      }

      ctx.clearRect(0, 0, cols * cs, rows * cs);
      ctx.drawImage(baseCanvas, 0, 0, cols * cs, rows * cs);

      for (const cell of litCells) {
        const x = cell.col * cs;
        const y = cell.row * cs;
        ctx.fillStyle = hc;
        ctx.fillRect(x, y, cs, cs);
        ctx.fillStyle = hcc;
        ctx.fillText(cell.char, x + cs / 2, y + baselineOffset);
      }

      hand.needsRedraw = litCells.size > 0;
      return hand.needsRedraw;
    };

    // ── Pointer: hover highlight + parallax target ───────────────────────
    const hoverHand = (hand: Hand, clientX: number, clientY: number, now: number): boolean => {
      const rect = hand.canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return false;

      const radius = liveRef.current.hoverRadius;
      const cellPxX = rect.width / hand.columns;
      const cellPxY = rect.height / hand.rows;
      const padX = radius * cellPxX;
      const padY = radius * cellPxY;

      if (
        clientX < rect.left - padX ||
        clientX > rect.right + padX ||
        clientY < rect.top - padY ||
        clientY > rect.bottom + padY
      ) {
        return false;
      }

      const mouseCol = ((clientX - rect.left) / rect.width) * hand.columns;
      const mouseRow = ((clientY - rect.top) / rect.height) * hand.rows;

      let closest: Cell | null = null;
      let closestDistSq = Infinity;
      for (const cell of hand.cellList) {
        const dx = mouseCol - cell.col;
        const dy = mouseRow - cell.row;
        const distSq = dx * dx + dy * dy;
        if (distSq < closestDistSq) {
          closestDistSq = distSq;
          closest = cell;
        }
      }
      if (closest && closestDistSq <= radius * radius) {
        highlightCluster(hand, closest, now);
        return true;
      }
      return false;
    };

    // ── On-demand render loop (runs ONLY while footer is visible and active) ──
    let rafId = 0;
    let isInViewport = false;
    let isTweening = false;

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const frame = () => {
      rafId = 0;
      if (!isInViewport || document.hidden) return;

      const now = Date.now();
      let anyHandsActive = false;
      for (const hand of hands) {
        if (renderHand(hand, now)) {
          anyHandsActive = true;
        }
      }

      let parallaxActive = false;
      if (allowInteractiveMotion) {
        const diffX = pointer.x - drift.x;
        const diffY = pointer.y - drift.y;
        if (Math.abs(diffX) > 0.05 || Math.abs(diffY) > 0.05) {
          drift.x += diffX * PARALLAX_EASE;
          drift.y += diffY * PARALLAX_EASE;
          parallaxActive = true;
        } else if (drift.x !== pointer.x || drift.y !== pointer.y) {
          drift.x = pointer.x;
          drift.y = pointer.y;
          parallaxActive = true;
        }
      }

      if (parallaxActive || isTweening) {
        applyWrapperTransform();
      }

      if (anyHandsActive || parallaxActive || isTweening) {
        rafId = requestAnimationFrame(frame);
      }
    };

    const requestLoop = () => {
      if (!isInViewport || document.hidden || rafId) return;
      rafId = requestAnimationFrame(frame);
    };

    const onMouseMove = (event: MouseEvent) => {
      if (!allowInteractiveMotion || !isInViewport || document.hidden) return;
      const strength = liveRef.current.parallaxStrength;
      const rect = root.getBoundingClientRect();
      const w = rect.width || 1;
      const h = rect.height || 1;
      pointer.x = ((event.clientX - rect.left) / w - 0.5) * strength * 2;
      pointer.y = ((event.clientY - rect.top) / h - 0.5) * strength * 2;
      const now = Date.now();
      for (const hand of hands) {
        hoverHand(hand, event.clientX, event.clientY, now);
      }
      requestLoop();
    };

    if (allowInteractiveMotion) {
      window.addEventListener("mousemove", onMouseMove, { passive: true });
    }

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (isInViewport) {
        requestLoop();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    // Observe the flow container (#contact) when inside fixed reveal wrapper so we know
    // when the footer is actually scrolled into view vs covered by <main>.
    const visibilityTarget = document.getElementById("contact") ?? root;
    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          isInViewport = entry.isIntersecting;
          if (isInViewport) {
            applyWrapperTransform();
            requestLoop();
          } else {
            stopLoop();
          }
        }
      },
      { threshold: 0.01 },
    );
    visibilityObserver.observe(visibilityTarget);

    // ── Reveal (chars + curtain) ─────────────────────────
    const chars = gsap.utils.toArray<HTMLElement>(root.querySelectorAll("[data-af-char]"));

    const animateIn = () => {
      if (prefersReducedMotion) {
        curtain.offset = 0;
        gsap.set(chars, { yPercent: 0 });
        applyWrapperTransform();
        return;
      }
      isTweening = true;
      requestLoop();
      gsap.to(curtain, {
        offset: 0,
        duration: 1,
        ease: "power3.out",
        overwrite: true,
        onUpdate: applyWrapperTransform,
        onComplete: () => {
          isTweening = false;
          applyWrapperTransform();
        },
      });
      gsap.to(chars, {
        yPercent: 0,
        duration: 1,
        ease: "power3.out",
        stagger: { each: 0.04, from: "center" },
        overwrite: true,
      });
    };

    const animateOut = () => {
      if (prefersReducedMotion) {
        curtain.offset = 125;
        gsap.set(chars, { yPercent: 125 });
        applyWrapperTransform();
        return;
      }
      isTweening = true;
      requestLoop();
      gsap.to(curtain, {
        offset: 125,
        duration: 0.4,
        ease: "power2.in",
        overwrite: true,
        onUpdate: applyWrapperTransform,
        onComplete: () => {
          isTweening = false;
          stopLoop();
        },
      });
      gsap.to(chars, {
        yPercent: 125,
        duration: 0.4,
        ease: "power2.in",
        stagger: { each: 0.01, from: "center" },
        overwrite: true,
      });
    };

    animateInRef.current = animateIn;
    animateOutRef.current = animateOut;

    const maskAll = () => {
      gsap.set(chars, { yPercent: 125 });
      applyWrapperTransform();
    };
    const showAll = () => {
      curtain.offset = 0;
      gsap.set(chars, { yPercent: 0 });
      applyWrapperTransform();
    };

    let observer: IntersectionObserver | null = null;

    if (prefersReducedMotion) {
      showAll();
    } else if (revealed !== undefined) {
      curtain.offset = revealed ? 0 : 125;
      if (revealed) showAll();
      else maskAll();
    } else if (revealOnScroll) {
      maskAll();

      let isRevealed = false;
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              if (!isRevealed) {
                isRevealed = true;
                animateIn();
              }
            } else {
              if (isRevealed) {
                isRevealed = false;
                animateOut();
              }
            }
          }
        },
        { root: getScrollParent(root), threshold: 0.1 },
      );
      observer.observe(root);
    } else {
      showAll();
    }

    return () => {
      isCancelled = true;
      stopLoop();
      if (allowInteractiveMotion) {
        window.removeEventListener("mousemove", onMouseMove);
      }
      document.removeEventListener("visibilitychange", onVisibilityChange);
      visibilityObserver.disconnect();
      observer?.disconnect();
      gsap.killTweensOf([curtain, ...chars]);
      for (const hand of hands) {
        hand.litCells.clear();
      }
      hands.length = 0;
    };
  }, [sig]);

  useEffect(() => {
    if (revealed === undefined) return;
    if (revealed) animateInRef.current();
    else animateOutRef.current();
  }, [revealed]);

  const startsHidden = !prefersReducedMotion && (revealed !== undefined ? !revealed : revealOnScroll);
  const offEdge = startsHidden ? 125 : 0;
  const allowInteractiveWillChange = isDesktopPointer && !prefersReducedMotion;

  return (
    <footer
      ref={rootRef}
      className={cn(
        "relative h-full w-full overflow-hidden min-h-[300px] sm:min-h-[420px] flex flex-col justify-between select-none pointer-events-auto",
        !background && "bg-white dark:bg-black",
        !textColor && "text-black dark:text-white",
        className
      )}
      style={{ backgroundColor: background, color: textColor, containerType: "inline-size" }}
    >
      {/* ASCII hands */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-between z-0">
        <div
          ref={leftWrapRef}
          className={cn(
            "relative w-2/5 min-w-[140px] sm:min-w-[200px]",
            allowInteractiveWillChange && "will-change-transform",
          )}
          style={{ transform: `translateX(-${offEdge}%)` }}
        >
          <canvas ref={leftCanvasRef} className="block h-auto w-full" />
        </div>
        <div
          ref={rightWrapRef}
          className={cn(
            "relative w-2/5 min-w-[140px] sm:min-w-[200px]",
            allowInteractiveWillChange && "will-change-transform",
          )}
          style={{ transform: `translateX(${offEdge}%)` }}
        >
          <canvas ref={rightCanvasRef} className="block h-auto w-full" />
        </div>
      </div>

      {/* Display headings */}
      <div className="relative z-10 w-full flex items-end justify-center gap-4 p-6 sm:p-10 mt-auto pointer-events-none">
        {headingLines.map((word, wi) => (
          <h2
            key={`${word}-${wi}`}
            aria-label={word}
            className="overflow-hidden font-black leading-none tracking-tight pb-[0.1em] -mb-[0.1em] uppercase text-center text-[#D7E2EA]"
            style={{
              fontSize: "clamp(2.5rem, 13cqw, 11rem)",
              color: textColor || "#D7E2EA",
            }}
          >
            {Array.from(word).map((ch, ci) => (
              <span
                key={ci}
                data-af-char
                aria-hidden="true"
                className="inline-block text-[#D7E2EA]"
              >
                {ch === " " ? "\u00A0" : ch}
              </span>
            ))}
          </h2>
        ))}
      </div>
    </footer>
  );
}

export default AnimatedFooter;
