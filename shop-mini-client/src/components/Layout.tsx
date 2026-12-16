import { Outlet } from "react-router";
import Header from "./Header";
import Footer from "./Footer";
import ParallaxBg from "./ParallaxBg";

export default function Layout() {
  return (
    <div className="app-shell">
      <ParallaxBg />
      <Header />
      <main className="app-main">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
