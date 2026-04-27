export type RideStyle =
  | "touring"
  | "sport"
  | "scenic"
  | "beginner";

export type RideStyleProfile = {
  easy: number;
  medium: number;
  description: string;
};

export const RideStyleProfiles: Record<RideStyle, RideStyleProfile> = {
  touring: {
    easy: 0.25,
    medium: 0.55,
    description: "Smooth, comfortable, predictable riding",
  },

  sport: {
    easy: 0.15,
    medium: 0.25,
    description: "Technical, twisty, performance-oriented",
  },

  scenic: {
    easy: 0.2,
    medium: 0.45,
    description: "Visually pleasant, relaxed pace",
  },

  beginner: {
    easy: 0.25,
    medium: 0.45,
    description: "Safety-first, low complexity",
  },
};
