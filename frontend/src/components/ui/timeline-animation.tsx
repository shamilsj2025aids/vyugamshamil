"use client";

import React from "react";
import { motion, useInView, type Variants } from "motion/react";

interface TimelineContentProps {
  children: React.ReactNode;
  animationNum: number;
  customVariants?: Variants;
  timelineRef: React.RefObject<HTMLElement | null>;
  className?: string;
  as?: "div" | "h1" | "h2" | "p" | "span" | "article";
}

export const TimelineContent: React.FC<TimelineContentProps> = ({
  children,
  animationNum,
  customVariants,
  timelineRef,
  className = "",
  as = "div",
}) => {
  const isInView = useInView(timelineRef, { once: true, margin: "-80px" });
  const MotionTag = motion[as] as React.ComponentType<any>;

  return (
    <MotionTag
      custom={animationNum}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      variants={customVariants}
      className={className}
    >
      {children}
    </MotionTag>
  );
};
