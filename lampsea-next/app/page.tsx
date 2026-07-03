import Link from "next/link";
import { Card } from "@/components/ui/Card";
import Button from "@/components/ui/Button";

const regions = [
  {
    name: "灯海之心",
    description: "宇宙的中心，所有灯火的起源之地",
    color: "#5b8cff",
  },
  {
    name: "不灭的史诗",
    description: "英雄们的传说在此永远流传",
    color: "#fbbf24",
  },
  {
    name: "人间灯火",
    description: "平凡世界中的不平凡故事",
    color: "#22d3ee",
  },
  {
    name: "花与贤者",
    description: "智慧与魔法交织的神秘领域",
    color: "#a855f7",
  },
  {
    name: "无限回响",
    description: "平行世界的回声在此交汇",
    color: "#f472b6",
  },
  {
    name: "外来的光",
    description: "来自未知宇宙的神秘光芒",
    color: "#34d399",
  },
];

export default function Home() {
  return (
    <div className="max-w-7xl mx-auto px-6">
      <section className="py-20 text-center">
        <div className="inline-block mb-6">
          <span
            className="px-4 py-2 text-xs font-medium rounded-full"
            style={{
              background: "rgba(91, 140, 255, 0.1)",
              border: "1px solid rgba(91, 140, 255, 0.2)",
              color: "var(--neon-blue)",
            }}
          >
            ✦ 欢迎来到灯海多元宇宙
          </span>
        </div>
        <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
          在无垠的灯海中
          <br />
          <span
            style={{
              background:
                "linear-gradient(135deg, var(--neon-blue), var(--neon-purple))",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            每一盏灯都是一个世界
          </span>
        </h1>
        <p className="text-lg text-white/60 max-w-2xl mx-auto mb-10">
          探索六大区域的奥秘，结识来自不同世界的传奇角色，
          在繁星城与志同道合的旅人分享你的故事。
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link href="/world">
            <Button size="lg">开始探索</Button>
          </Link>
          <Link href="/forum">
            <Button variant="outline" size="lg">
              进入繁星城
            </Button>
          </Link>
        </div>
      </section>

      <section className="py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">六大区域</h2>
          <p className="text-white/50">每个区域都有独特的故事等待你去发现</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {regions.map((region, index) => (
            <Card
              key={region.name}
              variant="hoverable"
              className="p-6"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div
                className="w-12 h-12 rounded-xl mb-4 flex items-center justify-center text-xl"
                style={{
                  background: `${region.color}20`,
                  border: `1px solid ${region.color}30`,
                }}
              >
                ✦
              </div>
              <h3 className="text-xl font-semibold mb-2" style={{ color: region.color }}>
                {region.name}
              </h3>
              <p className="text-white/60 text-sm">{region.description}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="py-16">
        <Card className="p-12 text-center">
          <h2 className="text-3xl font-bold mb-4">准备好了吗？</h2>
          <p className="text-white/60 max-w-xl mx-auto mb-8">
            加入灯海多元宇宙，创建属于你的角色，在繁星城留下你的足迹。
          </p>
          <Link href="/register">
            <Button size="lg">立即加入</Button>
          </Link>
        </Card>
      </section>
    </div>
  );
}
