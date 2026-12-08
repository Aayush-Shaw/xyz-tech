import type { Transition } from "motion/react";

export const bounce: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 26,
  mass: 0.8,
};

export const soft: Transition = {
  type: "spring",
  stiffness: 300,
  damping: 30,
};
