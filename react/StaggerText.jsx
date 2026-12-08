"use client";

/**
 * AnimateBox.dev — Stagger Text (React)
 * https://animatebox.dev
 *
 * 3D per-character flip. Client component — mount on a heading or line of copy.
 * © AnimateBox.dev — free / licensed use per product terms.
 */

import { useEffect, useMemo, useRef } from "react";
import { createStaggerText } from "./stagger-text.js";
import "./StaggerText.css";

function resolveCopy(text, children) {
  if (typeof text === "string") return text;
  if (typeof children === "string") return children;
  if (typeof children === "number") return String(children);
  if (Array.isArray(children)) {
    return children
      .map((child) =>
        typeof child === "string" || typeof child === "number" ? String(child) : ""
      )
      .join("")
      .replace(/\s+/g, " ")
      .trim();
  }
  return "";
}

/**
 * @param {{
 *   children?: import("react").ReactNode,
 *   text?: string,
 *   color?: string,
 *   flipColor?: string,
 *   staggerDuration?: number,
 *   staggerFrom?: "first" | "last" | "center" | "random",
 *   animation?: "hover" | "enter",
 *   rotateDirection?: "top" | "bottom" | "left" | "right",
 *   duration?: number,
 *   ease?: string,
 *   perspective?: number | string,
 *   align?: "start" | "center" | "end" | "left" | "right",
 *   className?: string,
 *   as?: keyof HTMLElementTagNameMap,
 * }} props
 */
export function StaggerText({
  children,
  text,
  color,
  flipColor,
  staggerDuration = 0.05,
  staggerFrom = "first",
  animation = "hover",
  rotateDirection = "top",
  duration = 0.55,
  ease = "cubic-bezier(0.22, 1, 0.36, 1)",
  perspective,
  align = "center",
  className = "",
  as: Tag = "h1",
}) {
  const rootRef = useRef(null);
  const copy = useMemo(() => resolveCopy(text, children), [text, children]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !copy) return undefined;

    const instance = createStaggerText(root, {
      text: copy,
      color,
      flipColor,
      staggerDuration,
      staggerFrom,
      animation,
      rotateDirection,
      duration,
      ease,
      perspective,
      align,
    });

    return () => {
      instance.destroy();
    };
  }, [
    copy,
    color,
    flipColor,
    staggerDuration,
    staggerFrom,
    animation,
    rotateDirection,
    duration,
    ease,
    perspective,
    align,
  ]);

  const classes = ["ab-stagger-text", className].filter(Boolean).join(" ");

  return (
    <Tag ref={rootRef} className={classes}>
      {copy}
    </Tag>
  );
}

export default StaggerText;
