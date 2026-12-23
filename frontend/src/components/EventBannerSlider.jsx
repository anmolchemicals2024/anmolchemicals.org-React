import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Image } from "./Common";

export default function EventBannerSlider({ banners = [] }) {
  const [position, setPosition] = useState(() =>
    Math.max(0, banners.length * 2 - 1),
  );
  const [paused, setPaused] = useState(false);
  const [animate, setAnimate] = useState(true);
  const pointerStart = useRef(null);
  const didDrag = useRef(false);
  const count = banners.length;
  const copies = 5;

  useEffect(() => {
    if (paused || count < 2) return;
    const timer = window.setInterval(() => setPosition((value) => value + 1), 3500);
    return () => window.clearInterval(timer);
  }, [count, paused]);

  if (!count) return null;
  const move = (step) => setPosition((value) => value + step);
  const beginDrag = (event) => {
    if (event.target.closest("button")) return;
    pointerStart.current = { x: event.clientX, y: event.clientY };
    didDrag.current = false;
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };
  const finishDrag = (event) => {
    if (!pointerStart.current) return;
    const deltaY = event.clientY - pointerStart.current.y;
    const deltaX = event.clientX - pointerStart.current.x;
    pointerStart.current = null;
    if (Math.abs(deltaY) < 30 || Math.abs(deltaY) < Math.abs(deltaX)) return;
    didDrag.current = true;
    move(deltaY < 0 ? 1 : -1);
  };
  const normalizeTrack = (value) => {
    if (value >= count * 3 - 1) return value - count;
    if (value < count * 2 - 1) return value + count;
    return value;
  };

  return (
    <div
      className="event-banner-slider"
      role="region"
      aria-label="Events and exhibitions"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
      }}
      onPointerDown={beginDrag}
      onPointerUp={finishDrag}
      onPointerCancel={() => {
        pointerStart.current = null;
      }}
    >
      <div className="event-banner-window" aria-live="off">
        <div
          className={"event-banner-track" + (animate ? " is-animated" : "")}
          style={{
            "--event-track-count": count * copies,
            "--event-position": position,
          }}
          onTransitionEnd={(event) => {
            if (event.target !== event.currentTarget) return;
            const next = normalizeTrack(position);
            if (next !== position) {
              setAnimate(false);
              setPosition(next);
              requestAnimationFrame(() => setAnimate(true));
            }
          }}
        >
          {Array.from({ length: copies }, (_, copy) => copy).flatMap((copy) =>
            banners.map((banner, index) => {
              const trackIndex = copy * count + index;
              const focused = count === 1
                ? trackIndex === position + 1
                : (trackIndex - position + count) % count === 1;
              return (
                <Link
                  key={`${copy}-${banner.id || index}`}
                  className={"event-banner-slide" + (focused ? " is-focused" : "")}
                  to={
                    "/exhibitionevents.php?slug=" +
                    encodeURIComponent(banner.event_slug)
                  }
                  aria-label={banner.image_title || banner.home_title}
                  aria-current={focused ? "true" : undefined}
                  tabIndex={focused ? 0 : -1}
                  draggable="false"
                  onClick={(event) => {
                    if (didDrag.current) {
                      event.preventDefault();
                      didDrag.current = false;
                    }
                  }}
                >
                  <Image
                    src={banner.image_path}
                    className="img-fluid"
                    alt={banner.image_title || banner.home_title}
                  />
                </Link>
              );
            }),
          )}
        </div>
      </div>
      {count > 1 && (
        <div className="event-banner-controls" aria-label="Slider controls">
          <button
            type="button"
            aria-label="Previous event banner (move down)"
            onClick={() => move(-1)}
          >
            <i className="fa fa-angle-left" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Next event banner (move up)"
            onClick={() => move(1)}
          >
            <i className="fa fa-angle-right" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
