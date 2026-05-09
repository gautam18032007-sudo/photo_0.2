import { motion } from "framer-motion";
import { AudioLines, Film, Image, Sparkles } from "lucide-react";

const cards = [
  { icon: Image, title: "Image Editor", desc: "Retouch and enhance visuals", type: "image" },
  { icon: Film, title: "Video Editor", desc: "Timeline based storytelling", type: "video" },
  { icon: AudioLines, title: "Audio Studio", desc: "Clean voice and mix tracks", type: "audio" },
  { icon: Sparkles, title: "AI Assistant", desc: "Prompt-driven creative actions", type: "image" },
];

export default function ModernDashboard({ onCreateProject }) {
  return (
    <div className="modern-dashboard">
      <header>
        <h1>Creator Dashboard</h1>
        <p>Modern studio workflows for image, video, and audio creators.</p>
      </header>
      <section className="modern-dashboard-grid">
        {cards.map((card, index) => (
          <motion.button
            key={card.title}
            className="dashboard-card"
            onClick={() => onCreateProject(card.type)}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.06 }}
          >
            <card.icon size={22} />
            <h3>{card.title}</h3>
            <p>{card.desc}</p>
          </motion.button>
        ))}
      </section>
    </div>
  );
}
