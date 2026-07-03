import Link from "next/link";

export default function Footer() {
  return (
    <footer
      className="mt-20 border-t"
      style={{ borderColor: "var(--glass-border)" }}
    >
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center text-lg"
                style={{
                  background:
                    "linear-gradient(135deg, var(--neon-blue), var(--neon-purple))",
                }}
              >
                ✦
              </div>
              <span className="font-semibold text-lg">灯海多元宇宙</span>
            </div>
            <p className="text-white/50 text-sm leading-relaxed max-w-md">
              在无垠的灯海中，每一盏灯都是一个世界。欢迎来到灯海多元宇宙，探索六大区域，结识传奇角色，在繁星城与同好交流。
            </p>
          </div>

          <div>
            <h4 className="font-medium mb-4 text-white/80">探索</h4>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/world"
                  className="text-sm text-white/50 hover:text-white transition-colors"
                >
                  世界观
                </Link>
              </li>
              <li>
                <Link
                  href="/roles"
                  className="text-sm text-white/50 hover:text-white transition-colors"
                >
                  角色图鉴
                </Link>
              </li>
              <li>
                <Link
                  href="/forum"
                  className="text-sm text-white/50 hover:text-white transition-colors"
                >
                  繁星城
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-medium mb-4 text-white/80">其他</h4>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/login"
                  className="text-sm text-white/50 hover:text-white transition-colors"
                >
                  登录
                </Link>
              </li>
              <li>
                <Link
                  href="/register"
                  className="text-sm text-white/50 hover:text-white transition-colors"
                >
                  注册
                </Link>
              </li>
              <li>
                <Link
                  href="/profile"
                  className="text-sm text-white/50 hover:text-white transition-colors"
                >
                  个人中心
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div
          className="border-t mt-10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4"
          style={{ borderColor: "var(--glass-border)" }}
        >
          <p className="text-sm text-white/30">
            © {new Date().getFullYear()} 灯海多元宇宙. All rights reserved.
          </p>
          <p className="text-sm text-white/30">
            愿每一盏灯，都能照亮前行的路
          </p>
        </div>
      </div>
    </footer>
  );
}
