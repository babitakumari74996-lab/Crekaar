"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

interface ImageWithFallbackProps {
  src?: string;
  alt: string;
  width?: number;
  height?: number;
  loading?: "lazy" | "eager";
  className?: string;
  priority?: boolean;
  placeholder?: string;
  fetchPriority?: "high" | "low" | "auto";
}

const FALLBACK_PLACEHOLDER = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'%3E%3Crect fill='%23E5E5E5' width='400' height='300'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23999' font-family='system-ui' font-size='14'%3EImage unavailable%3C/text%3E%3C/svg%3E";

export function ImageWithFallback({ 
  src, 
  alt, 
  width, 
  height, 
  loading = "lazy", 
  className,
  priority = false,
  placeholder = FALLBACK_PLACEHOLDER,
  fetchPriority
}: ImageWithFallbackProps) {
  const [imageSrc, setImageSrc] = useState(src ?? placeholder);
  const [hasError, setHasError] = useState(!src);

  return (
    <img
      src={imageSrc}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      className={cn("object-cover w-full h-full", className)}
      onError={() => {
        if (!hasError) {
          setHasError(true);
          setImageSrc(placeholder);
        }
      }}
      {...(priority ? { priority: true as const } : {})}
      fetchPriority={fetchPriority ?? "auto"}
    />
  );
}