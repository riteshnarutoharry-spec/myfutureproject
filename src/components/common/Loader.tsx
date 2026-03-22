import { motion } from "motion/react";

type SpinnerProps = {
  color?: string; // tailwind or custom hex/rgb
  size?: number;  // optional size prop
};

export const Spinner = ({ color = "border-submitButton", size = 4 }: SpinnerProps) => {
  return (
    <motion.div
      initial={{ rotate: 0 }}
      animate={{ rotate: 360 }}
      transition={{
        repeat: Infinity,
        duration: 0.6,
        ease: "linear",
      }}
      className={`border-2 border-t-transparent rounded-full ${color} w-${size} h-${size}`}
    />
  );
};
