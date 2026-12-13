/**
 * Card — Kwendi surface.
 * `flat` sits on the paper background, `raised` carries the 3D bottom edge,
 * `warm` is the terracotta tint used for reward/secondary blocks.
 */
import * as React from "react";
import { cn } from "@/lib/utils";

type Tone = "flat" | "raised" | "warm";

const TONE: Record<Tone, string> = {
  flat: "bg-k-surface border border-k-line",
  raised: "bg-k-surface border border-k-line shadow-k-rest",
  warm: "bg-k-brown-50 border border-k-line",
};

export const Card = ({
  className,
  tone = "flat",
  as: Tag = "div",
  ...props
}: React.HTMLAttributes<HTMLElement> & { tone?: Tone; as?: "div" | "section" | "article" }) => (
  <Tag className={cn("rounded-k-lg", TONE[tone], className)} {...props} />
);
