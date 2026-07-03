"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/", label: "首页" },
  { href: "/world", label: "世界观" },
  { href: "/roles", label: "角色图鉴" },
  { href: "/forum", label: "繁星城" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  return (
    <nav
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-[rgba(10,10,15,0.92)] backdrop-blur-xl shadow-lg py-3"
          : "bg-[rgba(10,10,15,0.5)] backdrop-blur-xl py-5"
      )}
      style={{
        borderBottom: "1px solid var(--glass-border)",
      }}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center text-lg"
            style={{
              background:
                "linear-gradient(135deg, var(--neon-blue), var(--neon-purple))",
            }}
          >
            ✦
          </div>
          <span className="font-semibold text-lg tracking-wide group-hover:text-neon-blue transition-colors">
            灯海多元宇宙
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => {
            const isActive =
              pathname === link.href ||
              (link.href !== "/" && pathname?.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-sm tracking-wider transition-all duration-300 relative py-1",
                  isActive
                    ? "text-white"
                    : "text-white/60 hover:text-white"
                )}
              >
                {link.label}
                {isActive && (
                  <span
                    className="absolute -bottom-1 left-0 right-0 h-0.5 rounded-full"
                    style={{
                      background:
                        "linear-gradient(90deg, var(--neon-blue), var(--neon-purple))",
                    }}
                  />
                )}
              </Link>
            );
          })}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/login"
            className="px-4 py-2 text-sm text-white/70 hover:text-white transition-colors"
          >
            登录
          </Link>
          <Link
            href="/register"
            className="px-5 py-2 text-sm rounded-lg font-medium transition-all duration-200 hover:scale-105"
            style={{
              background:
                "linear-gradient(135deg, var(--neon-blue), var(--neon-purple))",
              boxShadow: "0 4px 20px rgba(91, 140, 255, 0.3)",
            }}
          >
            注册
          </Link>
        </div>

        <button
          className="md:hidden p-2 text-white/70 hover:text-white"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="菜单"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            {mobileMenuOpen ? (
              <>
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </>
            ) : (
              <>
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </>
            )}
          </svg>
        </button>
      </div>

      {mobileMenuOpen && (
        <div
          className="md:hidden glass-panel-md mx-4 mt-2 p-4"
          style={{ backdropFilter: "blur(20px) saturate(1.5)" }}
        >
          <div className="flex flex-col gap-2">
            {navLinks.map((link) => {
              const isActive =
                pathname === link.href ||
                (link.href !== "/" && pathname?.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "px-4 py-3 rounded-lg text-sm transition-colors",
                    isActive
                      ? "bg-white/10 text-white"
                      : "text-white/70 hover:bg-white/5 hover:text-white"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
            <div className="border-t border-white/10 my-2" />
            <Link
              href="/login"
              className="px-4 py-3 rounded-lg text-sm text-white/70 hover:bg-white/5 hover:text-white"
            >
              登录
            </Link>
            <Link
              href="/register"
              className="px-4 py-3 rounded-lg text-sm font-medium text-center"
              style={{
                background:
                  "linear-gradient(135deg, var(--neon-blue), var(--neon-purple))",
              }}
            >
              注册
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
