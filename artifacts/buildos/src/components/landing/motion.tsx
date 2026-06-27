import React from "react";
import {
  motion,
  type Variants,
  type MotionProps,
} from "framer-motion";

const ease = [0.16, 1, 0.3, 1] as const;

export const fadeUpVariants: Variants = {
  hidden: { opacity: 0, y: 32 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease } },
};

export const fadeInVariants: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.5, ease } },
};

export const staggerContainerVariants: Variants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
};

export const staggerItemVariants: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease } },
};

export const slideLeftVariants: Variants = {
  hidden: { opacity: 0, x: -36 },
  show: { opacity: 1, x: 0, transition: { duration: 0.65, ease } },
};

export const slideRightVariants: Variants = {
  hidden: { opacity: 0, x: 36 },
  show: { opacity: 1, x: 0, transition: { duration: 0.65, ease } },
};

const VIEWPORT = { once: true, amount: 0.15 };

type DivProps = React.HTMLAttributes<HTMLDivElement> & MotionProps;

export function FadeUp({ children, className, delay = 0, ...rest }: DivProps & { delay?: number }) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={VIEWPORT}
      variants={{
        hidden: { opacity: 0, y: 32 },
        show: { opacity: 1, y: 0, transition: { duration: 0.65, ease, delay } },
      }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export function FadeIn({ children, className, delay = 0, ...rest }: DivProps & { delay?: number }) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={VIEWPORT}
      variants={{
        hidden: { opacity: 0 },
        show: { opacity: 1, transition: { duration: 0.55, ease, delay } },
      }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export function StaggerGrid({ children, className, ...rest }: DivProps) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={VIEWPORT}
      variants={staggerContainerVariants}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className, ...rest }: DivProps) {
  return (
    <motion.div
      className={className}
      variants={staggerItemVariants}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export function SlideLeft({ children, className, delay = 0, ...rest }: DivProps & { delay?: number }) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={VIEWPORT}
      variants={{
        hidden: { opacity: 0, x: -36 },
        show: { opacity: 1, x: 0, transition: { duration: 0.65, ease, delay } },
      }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export function SlideRight({ children, className, delay = 0, ...rest }: DivProps & { delay?: number }) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={VIEWPORT}
      variants={{
        hidden: { opacity: 0, x: 36 },
        show: { opacity: 1, x: 0, transition: { duration: 0.65, ease, delay } },
      }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export { motion };
