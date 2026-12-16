import { useEffect, useRef } from "react";

/**
 * Nền 2.5D Parallax phong cách cửa hàng thời trang tối giản:
 * nhẹ nhàng, mờ dịu ở nền để làm nổi bật sản phẩm ở tiền cảnh.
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
      const idleX = Math.sin(t * 0.45) * 0.25;
      const idleY = Math.cos(t * 0.35) * 0.18;

      currentX += (targetX + idleX - currentX) * 0.05;
      currentY += (targetY + idleY - currentY) * 0.05;

      if (l1Ref.current) {
        l1Ref.current.style.transform = `translate3d(${currentX * -12}px, ${currentY * -10 - scrollY * 0.04}px, 0) scale(1.06)`;
      }
      if (l2Ref.current) {
        l2Ref.current.style.transform = `perspective(1000px) rotateX(${currentY * -2}deg) rotateY(${currentX * 2.5}deg) translate3d(${currentX * -26}px, ${currentY * -20 - scrollY * 0.1}px, 0)`;
      }
      if (l3Ref.current) {
        l3Ref.current.style.transform = `translate3d(${currentX * -42}px, ${currentY * -30 - scrollY * 0.16}px, 0)`;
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
      {/* Lớp 1: Ảnh studio quần áo tối giản làm mờ dịu */}
      <div
        ref={l1Ref}
        className="parallax-layer parallax-l1"
        style={{ backgroundImage: "url('/images/bg-25d-l1.jpg')" }}
      />

      {/* Lớp 2: Ánh sáng đa sắc nhẹ nhàng */}
      <div ref={l2Ref} className="parallax-layer parallax-l2">
        <div className="fashion-glow glow-left" />
        <div className="fashion-glow glow-right" />
        <div className="fashion-glow glow-center" />
        <div className="fashion-frame" />
      </div>

      {/* Lớp 3: Hạt sáng nắng nhẹ tiền cảnh */}
      <div ref={l3Ref} className="parallax-layer parallax-l3">
        <span className="mote m1" />
        <span className="mote m2" />
        <span className="mote m3" />
        <span className="mote m4" />
      </div>

      {/* Lớp phủ sáng mịn giữ tập trung vào sản phẩm */}
      <div className="parallax-veil" />
    </div>
  );
}
