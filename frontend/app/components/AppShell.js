"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  FiActivity,
  FiBookOpen,
  FiClock,
  FiGithub,
  FiHome,
  FiMenu,
  FiMic,
  FiX,
  FiZap,
  FiExternalLink,
} from "react-icons/fi";

const navigation = [
  { label: "Dashboard", href: "/", icon: FiHome },
  { label: "AI Voice Tutor", href: "/tutor", icon: FiMic },
  { label: "English Practice", href: "/practice", icon: FiBookOpen },
  { label: "Voice Lab", href: "/voice-lab", icon: FiActivity },
  { label: "Learning History", href: "/history", icon: FiClock },
];

export default function AppShell({ children }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  const closeMobileMenu = () => {
    setMobileOpen(false);
  };

  const sidebar = (
    <aside className="sidebar">
      <Link href="/" className="brand" onClick={closeMobileMenu}>
        <span className="brand-icon">
          <FiZap size={22} />
        </span>

        <span>
          <strong>BhashaBuddy</strong>
          <small>AI LEARNING STUDIO</small>
        </span>
      </Link>

      <div className="sidebar-label">YOUR WORKSPACE</div>

      <nav className="nav-list" aria-label="Main navigation">
        {navigation.map((item) => {
          const Icon = item.icon;

          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={closeMobileMenu}
              className={`nav-link ${active ? "active" : ""}`}
              aria-current={active ? "page" : undefined}
            >
              <Icon size={19} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-tip">
          <FiActivity size={20} />
          <strong>One step every day</strong>
          <p>
            Practice conversations, learn new words, and build confidence
            through consistent learning.
          </p>
        </div>

        <div className="sidebar-footer">Powered by Sarvam AI</div>
      </div>
    </aside>
  );

  return (
    <div className="app-layout">
      {/* Desktop Sidebar */}
      <div className="desktop-sidebar">{sidebar}</div>

      {/* Mobile Header */}
      <div className="mobile-header">
        <Link href="/" className="mobile-brand" onClick={closeMobileMenu}>
          <FiZap size={21} />
          BhashaBuddy
        </Link>

        <button
          type="button"
          className="icon-button"
          onClick={() => setMobileOpen((value) => !value)}
          aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
        >
          {mobileOpen ? <FiX size={22} /> : <FiMenu size={22} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {mobileOpen && (
        <div
          className="mobile-sidebar"
          id="mobile-navigation"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              closeMobileMenu();
            }
          }}
        >
          {sidebar}
        </div>
      )}

      {/* Main Content */}
      <div className="main-area">
        <header className="topbar">
          <div>
            <span className="topbar-label">BHASHABUDDY / AI STUDIO</span>
            <p>Build confidence. Speak naturally.</p>
          </div>

          <div className="topbar-status">
            <span className="status-dot" />
            Learning workspace
          </div>
        </header>

        <main className="main-content">{children}</main>

        <footer className="app-footer-minimal">
          <span>
            © 2026 <strong>BhashaBuddy Voice Lab</strong>
          </span>

          <span className="footer-credit">
            Built for Sarvam Year-End Hackathon 2026
          </span>

          <a
            href="https://github.com/SRCarlo"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-github-minimal"
          >
            <FiGithub size={15} />
            SRCarlo
          </a>
        </footer>
      </div>
    </div>
  );
}
