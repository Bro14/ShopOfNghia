export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <p>
          <strong>ShopOfNghia</strong> · © {year} · Công nghệ lập trình hiện đại
        </p>
        <p>Hotline: 1900 0000 · Email: hotro@shopofnghia.vn</p>
      </div>
    </footer>
  );
}
