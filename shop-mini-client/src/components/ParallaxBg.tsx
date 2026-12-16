import { useEffect, useRef } from "react";

/**
 * Nền 2.5D Parallax 3 lớp (L1 ảnh nền xa, L2 hình khối kính mờ trung cảnh, L3 hạt sáng tiền cảnh)
 * phản hồi theo chuột, cuộn trang và chuyển động trôi nhẹ liên tục.
 */
export default function ParallaxBg() {
  const l1Ref = useRef<HTMLDivElement>(null);
  const l2Ref = useRef<HTMLDivElement>(null);
  const l3Ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let scrollY = window.scrollY;
    let rafId = 0;
    const startTime = performance.now();

    const onMouseMove = (e: MouseEvent) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const onScroll = () => {
      scrollY = window.scrollY;
    };

    const tick = (now: number) => {
      const t = (now - startTime) * 0.001;
      const idleX = Math.sin(t * 0.6) * 0.35;
      const idleY = Math.cos(t * 0.45) * 0.25;

      currentX += (targetX + idleX - currentX) * 0.06;
      currentY += (targetY + idleY - currentY) * 0.06;

      if (l1Ref.current) {
        l1Ref.current.style.transform = `translate3d(${currentX * -18}px, ${currentY * -14 - scrollY * 0.05}px, 0) scale(1.08)`;
      }
      if (l2Ref.current) {
        l2Ref.current.style.transform = `perspective(900px) rotateX(${currentY * -3.5}deg) rotateY(${currentX * 4}deg) translate3d(${currentX * -42}px, ${currentY * -32 - scrollY * 0.14}px, 0)`;
      }
      if (l3Ref.current) {
        l3Ref.current.style.transform = `translate3d(${currentX * -72}px, ${currentY * -52 - scrollY * 0.24}px, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="parallax-bg" aria-hidden="true">
      {/* Lớp 1: Nền xa Nano Banana 3 */}
      <div
        ref={l1Ref}
        className="parallax-layer parallax-l1"
        style={{ backgroundImage: "url('/images/bg-25d-l1.jpg')" }}
      />

      {/* Lớp 2: Trung cảnh kính mờ 2.5D */}
      <div ref={l2Ref} className="parallax-layer parallax-l2">
        <div className="glass-orb orb-1" />
        <div className="glass-orb orb-2" />
        <div className="glass-ring ring-1" />
        <div className="glass-ring ring-2" />
      </div>

      {/* Lớp 3: Tiền cảnh hạt sáng bokeh */}
      <div ref={l3Ref} className="parallax-layer parallax-l3">
        <span className="bokeh b1" />
        <span className="bokeh b2" />
        <span className="bokeh b3" />
        <span className="bokeh b4" />
        <span className="bokeh b5" />
      </div>

      {/* Lớp phủ giữ độ tương phản chữ/thẻ */}
      <div className="parallax-veil" />
    </div>
  );
}
