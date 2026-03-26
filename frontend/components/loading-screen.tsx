"use client";

import { useState, useEffect } from "react";
import { ChevronLeft, Loader2 } from "lucide-react";

interface LoadingScreenProps {
  tips: string[];
  onCancel?: () => void;
}

export function LoadingScreen({ tips, onCancel }: LoadingScreenProps) {
  const [currentTipIndex, setCurrentTipIndex] = useState(0);
  const [fade, setFade] = useState(false);

  useEffect(() => {
    if (tips.length === 0) return;

    const tipInterval = setInterval(() => {
      setFade(true);
      setTimeout(() => {
        setCurrentTipIndex((prev) => (prev + 1) % tips.length);
        setFade(false);
      }, 500);
    }, 8000);

    return () => clearInterval(tipInterval);
  }, [tips.length]);

  return (
    <div className="fixed inset-0 !z-50 bg-white flex items-center justify-center p-4">
      <div className="text-center w-full max-w-md relative">
        {/* Close button */}
        {onCancel && (
          <button
            onClick={onCancel}
            className="fixed left-4 top-4 flex items-center gap-2 opacity-70 cursor-pointer transition-colors"
            aria-label="Cancel upload"
          >
            <ChevronLeft className="h-6 w-6" />
            Go Back
          </button>
        )}

        {/* Loading animation */}
        <div className="mb-6">
          <Loader2 className="h-12 w-12 animate-spin mx-auto" />
        </div>

        {/* Loading text */}
        <h3 className="text-xl font-semibold mb-2">
          Processing your CV
        </h3>
        <p className="text-gray-500 mb-6">Please wait...</p>

        {/* CV Tip with fade transition */}
        <div className="bg-gray-300/50 p-4 mt-12 rounded-lg border border-gray-300">
          <p
            className={`text-gray-800 transition-opacity duration-500 ${
              fade ? "opacity-0" : "opacity-100"
            }`}
          >
            💡 {tips[currentTipIndex]}
          </p>
        </div>
      </div>
    </div>
  );
}
