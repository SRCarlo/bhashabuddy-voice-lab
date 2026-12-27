import Link from "next/link";
import {
  FiActivity,
  FiArrowRight,
  FiBookOpen,
  FiClock,
  FiMic,
  FiTarget,
  FiTrendingUp,
  FiZap,
} from "react-icons/fi";

const features = [
  {
    title: "AI Voice Tutor",
    description: "Speak with your AI tutor and receive spoken responses.",
    href: "/tutor",
    icon: FiMic,
  },
  {
    title: "English Practice",
    description: "Improve vocabulary, grammar and everyday communication.",
    href: "/practice",
    icon: FiBookOpen,
  },
  {
    title: "Voice Lab",
    description: "Experiment with speech generation and voice evaluation.",
    href: "/voice-lab",
    icon: FiActivity,
  },
  {
    title: "Learning History",
    description: "Review your saved practice activities and progress.",
    href: "/history",
    icon: FiClock,
  },
];

export default function DashboardPage() {
  return (
    <div>
      <section className="hero-card">
        <p className="eyebrow">YOUR PERSONAL AI LEARNING SPACE</p>
        <h1>Speak confidently. Learn continuously.</h1>
        <p>
          Practice spoken English, explore AI-powered voice technology and build
          confidence through daily conversations.
        </p>

        <Link
          href="/tutor"
          className="button-primary"
          style={{ marginTop: 15 }}
        >
          <FiMic size={18} />
          Start speaking
          <FiArrowRight size={17} />
        </Link>
      </section>

      <section style={{ marginTop: 32 }}>
        <div className="page-heading">
          <div>
            <p className="eyebrow">YOUR WORKSPACE</p>
            <h2 className="page-title" style={{ fontSize: 25 }}>
              Learning tools
            </h2>
            <p className="page-description">
              Choose an activity to continue your learning journey.
            </p>
          </div>
        </div>

        <div className="grid-2">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <Link
                href={feature.href}
                key={feature.href}
                className="feature-card"
              >
                <div className="feature-icon">
                  <Icon size={23} />
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 7,
                    marginTop: 20,
                    color: "#a78bfa",
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  Open workspace <FiArrowRight />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="grid-3" style={{ marginTop: 25 }}>
        <div className="card">
          <FiTarget size={22} color="#a78bfa" />
          <div className="stat-value">Daily</div>
          <div className="stat-label">Practice goal</div>
        </div>
        <div className="card">
          <FiTrendingUp size={22} color="#22d3ee" />
          <div className="stat-value">Improve</div>
          <div className="stat-label">Speaking confidence</div>
        </div>
        <div className="card">
          <FiZap size={22} color="#fbbf24" />
          <div className="stat-value">AI Powered</div>
          <div className="stat-label">Learning experience</div>
        </div>
      </section>
    </div>
  );
}
