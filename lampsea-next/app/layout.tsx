import type { Metadata } from "next";
import "./globals.css";
import StarfieldBackground from "@/components/layout/StarfieldBackground";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "灯海多元宇宙",
  description:
    "灯海多元宇宙 - 世界观展示与社区论坛。探索六大区域，结识传奇角色，在繁星城与同好交流。",
  icons: {
    icon: "https://p11-flow-imagex-sign.byteimg.com/tos-cn-i-a9rns2rl98/6de428572e5c4f0aa1d965a941aa2a40.jpg~tplv-a9rns2rl98-image.png?lk3s=8e244e95&rcl=202603291555408639EF2D640FA8DFFFB8&rrcfp=dafada99&x-expires=2090994940&x-signature=cGQBCmonW0ZkJzWy7QTmrE1Ymqc%3D",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>
        <StarfieldBackground />
        <Navbar />
        <main className="min-h-screen pt-20">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
