"use client";

import {
  Ticket,
  Music,
  Award,
  Mic,
  PartyPopper,
  Calendar,
} from "lucide-react";

const ICONS = [Ticket, Music, Award, Mic, PartyPopper, Calendar];

const POSITIONS = [
  5, 10, 15, 20, 25, 30,
  35, 40, 45, 50, 55, 60,
  65, 70, 75, 80, 85, 90, 95
];

export const AnimatedIcons = () => {
  return (
    <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
      {POSITIONS.map((left, index) => {
        const Icon = ICONS[index % ICONS.length];

        return (
          <Icon
            key={index}
            className="absolute animate-float-pro"
            style={{
              left: `${left}%`,
              bottom: "-15%",
              width: 42,
              height: 42,
              stroke: "#ff2b2b",
              strokeWidth: 1.8,
              opacity: 0.18,
              filter: "blur(0.4px)",
              animationDelay: `${index * -6}s`,
              animationDuration: "32s",
            }}
          />
        );
      })}
    </div>
  );
};

