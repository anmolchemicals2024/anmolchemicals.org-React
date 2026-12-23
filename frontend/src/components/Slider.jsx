import React, { useEffect, useRef, useState } from "react";

// Retain the source Swiper markup and theme rules; React owns its state.
export default function Slider({
  children,
  columns = 3,
  autoplay = false,
  dots = true,
  margin = 30,
  className = "",
}) {
  const slides = React.Children.toArray(children),
    [index, setIndex] = useState(0),
    [visible, setVisible] = useState(columns),
    touch = useRef(null);
  useEffect(() => {
    const resize = () => {
      const width = window.innerWidth;
      setVisible(
        width >= 1200
          ? columns
          : width >= 992
            ? Math.min(columns, columns === 4 ? 3 : 2)
            : width >= 576
              ? Math.min(columns, 2)
              : 1,
      );
    };
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [columns]);
  const last = Math.max(0, slides.length - visible);
  useEffect(() => setIndex((i) => Math.min(i, last)), [last]);
  useEffect(() => {
    if (!autoplay || !last) return;
    const timer = setInterval(
      () => setIndex((i) => (i >= last ? 0 : i + 1)),
      3000,
    );
    return () => clearInterval(timer);
  }, [autoplay, last]);
  const move = (step) => setIndex((i) => Math.max(0, Math.min(last, i + step)));
  return (
    <div
      className={
        "swiper-slider react-source-slider source-columns-" +
        columns +
        " " +
        className
      }
      style={{
        "--slider-columns": columns,
        "--slider-gap": margin + "px",
        "--slider-index": index,
      }}
      onTouchStart={(e) => {
        touch.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const delta = touch.current - e.changedTouches[0].clientX;
        if (Math.abs(delta) > 30) move(delta > 0 ? 1 : -1);
        touch.current = null;
      }}
    >
      <div className="swiper-wrapper">
        {slides.map((slide, i) => (
          <div
            className="swiper-slide"
            key={slide.key || i}
            aria-hidden={i < index || i >= index + visible}
          >
            {slide}
          </div>
        ))}
      </div>
      {dots && last > 0 && (
        <div className="swiper-pagination">
          {Array.from({ length: last + 1 }, (_, i) => (
            <span
              role="button"
              tabIndex={0}
              key={i}
              className={
                "swiper-pagination-bullet" +
                (i === index ? " swiper-pagination-bullet-active" : "")
              }
              aria-label={"Go to slide " + (i + 1)}
              onClick={() => setIndex(i)}
              onKeyDown={(e) => {
                if (e.key === "Enter") setIndex(i);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
