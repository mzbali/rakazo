import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { useHostBridge } from "./host-bridge.js";
import { useWords } from "./labels.js";

/** Prop text as one trimmed string; the products module and captions read it too. */
export const text = (value: unknown) =>
  typeof value === "string" || typeof value === "number" ? String(value).trim() : "";

const DATA_IMAGE = /^data:image\/[a-z0-9.+-]+[;,]/i;
const PAGE_IMAGE = "image:";
let pageImages = new Map<string, string>();

export function setPageImages(images: unknown) {
  pageImages = new Map(
    images && typeof images === "object"
      ? Object.entries(images).filter(
          (entry): entry is [string, string] =>
            typeof entry[1] === "string" && DATA_IMAGE.test(entry[1]),
        )
      : [],
  );
}

/** The viewer loads nothing from the network: a picture is embedded, or an id the host resolves. */
export function imageSource(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  if (value.startsWith(PAGE_IMAGE)) return pageImages.get(value.slice(PAGE_IMAGE.length));
  if (DATA_IMAGE.test(value)) return value;
  return imageRefId(value) ? value : undefined;
}

/** The id in a rakazo-image: reference, which the host swaps for the stored bytes. */
function imageRefId(source: string): string | undefined {
  return /^rakazo-image:([a-z0-9-]+)$/i.exec(source)?.[1];
}

/**
 * The src a picture can draw: a data URI at once, or a host-resolved id once its bytes arrive.
 * An id that resolves to nothing stays blank, like a picture that never loads.
 */
function useImageSource(source: string): string | undefined {
  const { image } = useHostBridge();
  const [src, setSrc] = useState<string | undefined>(() =>
    imageRefId(source) ? undefined : imageSource(source),
  );
  useEffect(() => {
    const id = imageRefId(source);
    if (!id) {
      setSrc(imageSource(source));
      return;
    }
    setSrc(undefined);
    let active = true;
    void image(id).then((resolved) => {
      if (active) setSrc(resolved ?? undefined);
    });
    return () => {
      active = false;
    };
  }, [source, image]);
  return src;
}

/** Sound and video may also be a blob the page made itself. */
function mediaSource(value: unknown, kind: "audio" | "video"): string | undefined {
  if (typeof value !== "string") return undefined;
  if (value.startsWith("blob:")) return value;
  return new RegExp(`^data:${kind}/[a-z0-9.+-]+[;,]`, "i").test(value) ? value : undefined;
}

/** 1.5, "16/9" or "4:3" as width over height; anything else leaves the picture's own shape. */
export function aspectRatio(value: unknown): number | undefined {
  if (typeof value === "number") return value > 0 && Number.isFinite(value) ? value : undefined;
  if (typeof value !== "string") return undefined;
  const match = /^\s*(\d+(?:\.\d+)?)\s*[/:]\s*(\d+(?:\.\d+)?)\s*$/.exec(value);
  if (!match) return aspectRatio(Number(value) || undefined);
  const ratio = Number(match[1]) / Number(match[2]);
  return ratio > 0 && Number.isFinite(ratio) ? ratio : undefined;
}

const px = (value: unknown) =>
  typeof value === "number" && value > 0 && Number.isFinite(value) ? value : undefined;

export { px };

type PictureProps = {
  source: string;
  alt: string;
  fit?: "contain" | "cover";
  style?: CSSProperties;
};

/** A soft fill shows until the current picture has drawn, then it fades in; it never waits forever. */
export function Picture(props: PictureProps) {
  return <PictureSource key={props.source} {...props} />;
}

function PictureSource({ source, alt, fit, style }: PictureProps) {
  const src = useImageSource(source);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 8000);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div className="rk-picture" data-loading={!loaded || undefined} style={style}>
      {src ? (
        <img
          src={src}
          alt={alt}
          decoding="async"
          data-fit={fit}
          onLoad={() => setLoaded(true)}
          onError={() => setLoaded(true)}
        />
      ) : null}
    </div>
  );
}

function boxStyle(input: { width?: unknown; height?: unknown; ratio?: unknown }) {
  const width = px(input.width);
  const height = px(input.height);
  const ratio = aspectRatio(input.ratio);
  const style: CSSProperties = {};
  if (width) style.maxWidth = width;
  if (height) style.height = height;
  else if (ratio) style.aspectRatio = String(ratio);
  return style;
}

function Caption({ children }: { children?: ReactNode }) {
  return children ? <figcaption className="rk-figcaption">{children}</figcaption> : null;
}

export function Image({
  src,
  alt,
  caption,
  fit,
  width,
  height,
  ratio,
}: {
  src?: string;
  alt?: string;
  caption?: string;
  fit?: "contain" | "cover";
  width?: number;
  height?: number;
  ratio?: number | string;
}) {
  const words = useWords();
  const source = imageSource(src);
  const [zoomed, setZoomed] = useState(false);
  if (!source) return null;
  const style = boxStyle({ width, height, ratio });
  const name = text(alt);
  return (
    <figure
      className="rk-figure"
      data-stored-photo={
        imageRefId(source) && !style.maxWidth && !style.height && !style.aspectRatio
          ? true
          : undefined
      }
      style={{ maxWidth: style.maxWidth }}
    >
      <button
        type="button"
        className="rk-zoom"
        aria-label={name ? words.t("enlarge", { name }) : words.t("enlargeImage")}
        onClick={() => setZoomed(true)}
      >
        <Picture
          source={source}
          alt={name}
          fit={fit}
          style={{ height: style.height, aspectRatio: style.aspectRatio }}
        />
      </button>
      <Caption>{text(caption)}</Caption>
      {zoomed ? <Lightbox source={source} alt={name} onClose={() => setZoomed(false)} /> : null}
    </figure>
  );
}

/** The picture at full size over the page; a click, Escape or the close button dismisses it. */
function Lightbox({ source, alt, onClose }: { source: string; alt: string; onClose: () => void }) {
  const src = useImageSource(source);
  const words = useWords();
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    close.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" || event.key === "Tab") {
        event.preventDefault();
        if (event.key === "Escape") onClose();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      opener?.focus?.();
    };
  }, [onClose]);
  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: Escape and the close button cover the keyboard.
    <div
      className="rk-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={alt || words.t("image")}
      onClick={onClose}
    >
      {src ? <img src={src} alt={alt} /> : <div className="rk-picture" />}
      <button
        ref={close}
        type="button"
        className="rk-lightbox-close"
        aria-label={words.t("close")}
        onClick={onClose}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M4 4l8 8M12 4l-8 8" />
        </svg>
      </button>
    </div>
  );
}

export function Video({
  src,
  alt,
  poster,
  caption,
  autoplay = true,
  loop,
  controls = true,
  fit = "contain",
  width,
  height,
  ratio,
}: {
  src?: string;
  alt?: string;
  poster?: string;
  caption?: string;
  autoplay?: boolean;
  loop?: boolean;
  controls?: boolean;
  fit?: "contain" | "cover";
  width?: number;
  height?: number;
  ratio?: number | string;
}) {
  const source = mediaSource(src, "video");
  const still = imageSource(poster);
  // A poster may be a host-resolved id, so the frame draws it the same way it draws a picture.
  const posterSrc = useImageSource(still ?? "");
  const [failed, setFailed] = useState<string | undefined>(undefined);
  if (!source && !still) return null;
  const style = boxStyle({ width, height, ratio: ratio ?? (height ? undefined : 16 / 9) });
  const reduced =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const play = autoplay !== false && !reduced;
  return (
    <figure className="rk-figure" style={{ maxWidth: style.maxWidth }}>
      {source && failed !== source ? (
        <div
          className="rk-picture"
          style={{ height: style.height, aspectRatio: style.aspectRatio }}
        >
          <video
            src={source}
            poster={posterSrc}
            aria-label={text(alt) || undefined}
            autoPlay={play}
            muted={play}
            loop={loop ?? autoplay !== false}
            controls={controls !== false}
            playsInline
            preload="metadata"
            data-fit={fit === "cover" ? "cover" : undefined}
            onError={() => setFailed(source)}
          />
        </div>
      ) : (
        <div
          className="rk-picture"
          role="img"
          aria-label={text(alt) || undefined}
          style={{ height: style.height, aspectRatio: style.aspectRatio }}
        >
          {posterSrc ? <img src={posterSrc} alt="" aria-hidden="true" /> : null}
        </div>
      )}
      <Caption>{text(caption)}</Caption>
    </figure>
  );
}

export function Audio({
  src,
  alt,
  caption,
  loop = false,
  width,
}: {
  src?: string;
  alt?: string;
  caption?: string;
  loop?: boolean;
  width?: number;
}) {
  const source = mediaSource(src, "audio");
  if (!source) return null;
  return (
    <figure className="rk-figure" style={{ maxWidth: px(width) }}>
      {/* biome-ignore lint/a11y/useMediaCaption: a page's sound clip has no caption track to offer. */}
      <audio
        className="rk-audio"
        src={source}
        aria-label={text(alt) || undefined}
        controls
        loop={loop === true}
        preload="metadata"
      />
      <Caption>{text(caption)}</Caption>
    </figure>
  );
}

type Photo = { src?: string; alt?: string };

const GALLERY_MAX = 8;

export function Gallery({
  photos,
  height = 360,
  radius = 22,
}: {
  photos?: Photo[];
  height?: number;
  radius?: number;
}) {
  const words = useWords();
  const items = (Array.isArray(photos) ? photos : [])
    .flatMap((photo) => {
      const src = imageSource(photo?.src);
      return src ? [{ src, alt: text(photo.alt) }] : [];
    })
    .slice(0, GALLERY_MAX);
  const track = useRef<HTMLDivElement>(null);
  const [chosen, setCurrent] = useState(0);
  const [zoomed, setZoomed] = useState<number>();
  if (items.length === 0) return null;
  const enlarged = zoomed === undefined ? undefined : items[zoomed];
  // Fewer photos on a later render keep the last one marked rather than none.
  const current = Math.min(chosen, items.length - 1);
  // A right-to-left track starts at zero and scrolls to negative offsets towards later photos.
  const side = (node: HTMLElement) => (getComputedStyle(node).direction === "rtl" ? -1 : 1);
  const show = (index: number, smooth = true) => {
    const node = track.current;
    if (!node) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    node.scrollTo({
      left: side(node) * index * node.clientWidth,
      behavior: smooth && !reduced ? "smooth" : "auto",
    });
    setCurrent(index);
  };
  const focusPhoto = (index: number) =>
    track.current
      ?.querySelectorAll<HTMLButtonElement>(".rk-zoom")
      [index]?.focus({ preventScroll: true });
  return (
    <section
      className="rk-gallery"
      aria-roledescription="carousel"
      aria-label={words.t("photos", { count: items.length })}
      style={{ height: px(height) ?? 360, borderRadius: px(radius) ?? 22 }}
    >
      {/* biome-ignore lint/a11y/noStaticElementInteractions: the scroller takes arrow keys to move between photos. */}
      <div
        className="rk-gallery-track"
        ref={track}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: arrow keys move between the photos.
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
            event.preventDefault();
            const step = (event.key === "ArrowRight" ? 1 : -1) * side(event.currentTarget);
            const next = Math.min(items.length - 1, Math.max(0, current + step));
            show(next);
            if (event.target !== event.currentTarget) focusPhoto(next);
          }
        }}
        onScroll={(event) => {
          const node = event.currentTarget;
          if (node.clientWidth > 0) {
            const index = Math.round((side(node) * node.scrollLeft) / node.clientWidth);
            setCurrent(Math.min(items.length - 1, Math.max(0, index)));
          }
        }}
      >
        {items.map((photo, index) => (
          <figure
            className="rk-gallery-slide"
            key={index}
            aria-roledescription="slide"
            aria-label={words.t("slideOf", { n: index + 1, total: items.length })}
          >
            <button
              type="button"
              className="rk-zoom"
              tabIndex={index === current ? 0 : -1}
              aria-label={
                photo.alt ? words.t("enlarge", { name: photo.alt }) : words.t("enlargeImage")
              }
              onClick={() => setZoomed(index)}
            >
              <Picture source={photo.src} alt={photo.alt} style={{ height: "100%" }} />
            </button>
          </figure>
        ))}
      </div>
      {enlarged ? (
        <Lightbox source={enlarged.src} alt={enlarged.alt} onClose={() => setZoomed(undefined)} />
      ) : null}
      {items.length > 1
        ? (
            [
              ["previous", -1, current > 0],
              ["next", 1, current < items.length - 1],
            ] as const
          ).map(([way, step, shown]) =>
            shown ? (
              <button
                key={way}
                type="button"
                className="rk-gallery-arrow"
                data-way={way}
                tabIndex={-1}
                aria-label={words.t(way === "next" ? "nextPhoto" : "previousPhoto")}
                onClick={() => {
                  show(current + step, false);
                  focusPhoto(current + step);
                }}
              >
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d={way === "next" ? "M6 3.5 10.5 8 6 12.5" : "M10 3.5 5.5 8 10 12.5"} />
                </svg>
              </button>
            ) : null,
          )
        : null}
      {items.length > 1 ? (
        <div className="rk-gallery-dots">
          {items.map((_, index) => (
            <button
              key={index}
              type="button"
              aria-label={words.t("showPhoto", { n: index + 1 })}
              aria-current={index === current || undefined}
              onClick={() => show(index)}
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}
