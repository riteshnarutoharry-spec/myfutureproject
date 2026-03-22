export const downUpAnimationLogin = {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0, transition: { duration: 1.4 } },
    exit: { opacity: 0, y: -20, transition: { duration: 1.2 } },
};

export const downUpAnimation = {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.25 } },
    exit: { opacity: 0, y: -10, transition: { duration: 0.2 } },
};

export const sideAnimation = {
  initial: { x: "100%", opacity: 0 },
  animate: { x: "0%", opacity: 1, transition: { duration: 0.3 } },
  exit: { x: "100%", opacity: 0, transition: { duration: 0.2 } },
};

export const overlayAnimation = {
  initial: { scale: 0.99, opacity: 0 },
  animate: { scale: 1, opacity: 1, transition: { duration: 0.3 } },
  exit: { scale: 0.99, opacity: 0, transition: { duration: 0.2 } },
};

export const addToCartButtonAnimation = {
  hidden: { scale: 0.95, opacity: 0 },
  visible: { scale: 1, opacity: 1, transition: { duration: 0.2 } },
  exit: { scale: 0.95, opacity: 0, transition: { duration: 0.1 } },
};

export const middleExpandAnimation = {
  hidden: { scaleX: 0, opacity: 0, originX: 0.5 },
  visible: {
    scaleX: 1,
    opacity: 1,
    transition: { duration: 0.25 },
  },
  exit: {
    scaleX: 0,
    opacity: 0,
    originX: 0.5,
    transition: { duration: 0.25 },
  },
};


