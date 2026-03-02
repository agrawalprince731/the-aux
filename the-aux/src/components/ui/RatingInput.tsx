"use client";

import { motion } from "framer-motion";
import { Star, StarHalf } from "lucide-react";
import { useState } from "react";

interface RatingInputProps {
  value?: number;
  onChange?: (rating: number) => void;
  size?: "sm" | "md" | "lg";
  readonly?: boolean;
}

export function RatingInput({
  value = 0,
  onChange,
  size = "md",
  readonly = false,
}: RatingInputProps) {
  const [hover, setHover] = useState(0);
  const display = hover || value;

  const sizeMap = { sm: 14, md: 20, lg: 28 };
  const iconSize = sizeMap[size];

  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = display >= star;
        const halfFilled = display >= star - 0.5 && display < star;

        return (
          <motion.button
            key={star}
            type="button"
            disabled={readonly}
            whileTap={readonly ? {} : { scale: 1.3 }}
            whileHover={readonly ? {} : { scale: 1.1 }}
            className="relative cursor-pointer disabled:cursor-default"
            onMouseEnter={() => !readonly && setHover(star)}
            onMouseLeave={() => !readonly && setHover(0)}
            onClick={() => {
              if (!readonly && onChange) {
                onChange(value === star ? star - 0.5 : star);
              }
            }}
          >
            {halfFilled ? (
              <StarHalf
                size={iconSize}
                className="text-yellow-400 fill-yellow-400"
              />
            ) : (
              <Star
                size={iconSize}
                className={
                  filled
                    ? "text-yellow-400 fill-yellow-400"
                    : "text-text-muted"
                }
              />
            )}
          </motion.button>
        );
      })}
      {size !== "sm" && (
        <span className="ml-1.5 text-sm font-mono text-text-secondary">
          {value > 0 ? value.toFixed(1) : ""}
        </span>
      )}
    </div>
  );
}

export function RatingDisplay({
  rating,
  size = "sm",
}: {
  rating: number;
  size?: "sm" | "md";
}) {
  const fullStars = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.5;
  const iconSize = size === "sm" ? 12 : 16;

  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }, (_, i) => {
        if (i < fullStars) {
          return (
            <Star
              key={i}
              size={iconSize}
              className="text-yellow-400 fill-yellow-400"
            />
          );
        }
        if (i === fullStars && hasHalf) {
          return (
            <StarHalf
              key={i}
              size={iconSize}
              className="text-yellow-400 fill-yellow-400"
            />
          );
        }
        return <Star key={i} size={iconSize} className="text-text-muted" />;
      })}
      <span className="ml-1 text-xs font-mono text-text-secondary">
        {rating.toFixed(1)}
      </span>
    </div>
  );
}
