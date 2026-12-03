/**
 * Tạo hiệu ứng ảnh sản phẩm thu nhỏ và bay theo đường cong vòng cung vào biểu tượng giỏ hàng.
 * Gọi onArrive ngay khi ảnh chạm tới giỏ hàng.
 */
export function flyToCart(sourceImg: HTMLImageElement | null, onArrive?: () => void) {
  if (!sourceImg) {
    onArrive?.();
    return;
  }

  const cartEl = document.getElementById("header-cart-btn");
  if (!cartEl) {
    onArrive?.();
    return;
  }

  const start = sourceImg.getBoundingClientRect();
  const end = cartEl.getBoundingClientRect();
  if (start.width === 0 || start.height === 0) {
    onArrive?.();
    return;
  }

  const clone = document.createElement("img");
  clone.src = sourceImg.currentSrc || sourceImg.src;
  clone.alt = "";
  clone.className = "fly-to-cart-clone";
  clone.style.left = `${start.left}px`;
  clone.style.top = `${start.top}px`;
  clone.style.width = `${start.width}px`;
  clone.style.height = `${start.height}px`;
  document.body.appendChild(clone);

  const startX = start.left + start.width / 2;
  const startY = start.top + start.height / 2;
  const endX = end.left + end.width / 2;
  const endY = end.top + end.height / 2;

  const dx = endX - startX;
  const dy = endY - startY;

  // Điểm giữa tạo đường cong vòng cung, giữ luôn nằm trong khung nhìn
  const arcX = dx * 0.45 - 40;
  const rawArcY = dy * 0.45 - 70;
  const minSafeY = 16 - startY + start.height * 0.25;
  const arcY = Math.max(rawArcY, minSafeY);

  const animation = clone.animate(
    [
      {
        transform: "translate3d(0, 0, 0) scale(1)",
        opacity: 1,
        borderRadius: "12px",
      },
      {
        transform: `translate3d(${arcX}px, ${arcY}px, 0) scale(0.42)`,
        opacity: 0.95,
        borderRadius: "18px",
        offset: 0.5,
      },
      {
        transform: `translate3d(${dx}px, ${dy}px, 0) scale(0.14)`,
        opacity: 0.75,
        borderRadius: "999px",
      },
    ],
    {
      duration: 750,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      fill: "forwards",
    }
  );

  animation.onfinish = () => {
    clone.remove();
    onArrive?.();
    cartEl.classList.remove("cart-bump");
    void cartEl.offsetWidth;
    cartEl.classList.add("cart-bump");
  };
}
