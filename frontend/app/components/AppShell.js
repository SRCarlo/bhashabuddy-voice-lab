"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FiActivity,
  FiBookOpen,
  FiClock,
  FiHome,
  FiMenu,
  FiMic,
  FiX,
  FiZap,
} from "react-icons/fi";
import { useState } from "react";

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

  const sidebar = (
    <aside className="sidebar">
      <Link href="/" className="brand" onClick={() => setMobileOpen(false)}>
        <span className="brand-icon">
          <FiZap size={22} />
        </span>
        <span>
          <strong>BhashaBuddy</strong>
          <small>VOICE LAB</small>
        </span>
      </Link>

      <div className="sidebar-label">WORKSPACE</div>

      <nav className="nav-list">
        {navigation.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`nav-link ${active ? "active" : ""}`}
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
          <strong>Keep practicing</strong>
          <p>Small daily conversations can help improve your English.</p>
        </div>
        <div className="sidebar-footer">Powered by Sarvam AI</div>
      </div>
    </aside>
  );

  return (
    <div className="app-layout">
      <div className="desktop-sidebar">{sidebar}</div>

      <div className="mobile-header">
        <Link href="/" className="mobile-brand">
          <FiZap size={21} /> BhashaBuddy
        </Link>
        <button
          className="icon-button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <FiX size={22} /> : <FiMenu size={22} />}
        </button>
      </div>

      {mobileOpen && <div className="mobile-sidebar">{sidebar}</div>}

      <div className="main-area">
        <header className="topbar">
          <div>
            <span className="topbar-label">AI LEARNING STUDIO</span>
            <p>Build confidence. Speak naturally.</p>
          </div>
          <div className="topbar-status">
            <span className="status-dot" />
            Learning workspace
          </div>
        </header>

        <main className="main-content">{children}</main>
      </div>
    </div>
  );
}
