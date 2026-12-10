"use client";

import { cn } from "@/lib/utils";
import { whatsappHref } from "@/lib/utils";

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  loading?: "lazy" | "eager";
  className?: string;
  priority?: boolean;
  placeholder?: string;
  fetchPriority?: "high" | "low" | "auto";
  productSlug?: string;
  productName?: string;
}

const WHATSAPP_PLACEHOLDER = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'%3E%3Crect fill='%23E5E5E5' width='400' height='300'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23999' font-family='system-ui' font-size='14'%3EImage unavailable%3C/text%3E%3C/svg%3E";

export function ImageWithFallback({ 
  src, 
  alt, 
  width, 
  height, 
  loading = "lazy", 
  className,
  priority = false,
  placeholder = WHATSAPP_PLACEHOLDER,
  fetchPriority,
  productSlug,
  productName
}: ImageWithFallbackProps) {
  const [imageSrc, setImageSrc] = src ? [src] : [placeholder];
  const [hasError, setHasError] = !src;

  return (
    <div className={cn("relative overflow-hidden", className)}>
      <img
        src={imageSrc}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        className={cn("object-cover w-full h-full")}
        onError={() => {
          if (!hasError) {
            setHasError(true);
            setImageSrc(placeholder);
          }
        }}
        priority={priority}
        fetchPriority={fetchPriority}
      />
      {hasError && productSlug && productName && (
        <a
          href={whatsappHref(`Hi Crekaar, I'm interested in ${productName}. Could you share more details?`, "91809004088")}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute inset-0 flex items-center justify-center bg-ivory/95 backdrop-blur-sm z-10"
          aria-label={`Inquire about ${productName} on WhatsApp`}
        >
          <div className="text-center p-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#25D366] mb-3">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="12" fill="#25D366" />
                <path d="M17.5 14.4c-.3-.2-1.8-.9-2.1-1-.3-.1-.5-.2-.7.1-.2.3-.7 1-.9 1.2-.2.2-.3.2-.6.1-.3-.2-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.5-.6c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.2-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.4-1.1 1.1-1.1 2.6s1.1 3 1.3 3.2c.1.2 2.1 3.3 5.2 4.5 2.6 1 3.1.8 3.7.8.6-.1 1.8-.8 2-1.5.3-.7.3-1.4.2-1.5 0-.2-.2-.3-.4-.4ZM12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Z" fill="white" />
              </svg>
            </div>
            <p className="font-medium text-ink text-sm">Image unavailable</p>
            <p className="text-xs text-graphite/70 mt-1">Tap to inquire on WhatsApp</p>
          </div>
        </a>
      )}
    </div>
  );
}