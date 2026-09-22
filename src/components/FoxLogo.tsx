import React, { useState } from 'react';
import uploadedFoxLogo from '../assets/images/fox_logo_clean.png';

interface FoxLogoProps {
  className?: string;
}

export const FoxLogo: React.FC<FoxLogoProps> = ({
  className = 'w-5 h-5 sm:w-6 sm:h-6',
}) => {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none pointer-events-none shrink-0 ${className}`}
      aria-hidden="true"
    >
      {!imgError ? (
        <img
          src={uploadedFoxLogo}
          alt=""
          onError={() => setImgError(true)}
          className="w-full h-full object-contain filter contrast-125 brightness-110 transition-opacity duration-300"
        />
      ) : (
        <svg
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
          aria-hidden="true"
          focusable="false"
        >
          {/* Outer Contour Highlight */}
          <path
            d="M50 36 L22 18 L12 48 L34 68 L50 78 L66 68 L88 48 L78 18 Z"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* Topographic Inner Wave Layers */}
          <path
            d="M50 40 L26 24 L18 48 L36 65 L50 74 L64 65 L82 48 L74 24 Z"
            stroke="#FFFFFF"
            strokeWidth="1.3"
            strokeOpacity="0.85"
            strokeLinejoin="round"
          />
          <path
            d="M50 44 L30 30 L24 48 L38 62 L50 70 L62 62 L76 48 L70 30 Z"
            stroke="#E2E8F0"
            strokeWidth="1.0"
            strokeOpacity="0.7"
            strokeLinejoin="round"
          />
          <path
            d="M50 48 L34 36 L29 48 L40 59 L50 66 L60 59 L71 48 L66 36 Z"
            stroke="#CBD5E1"
            strokeWidth="0.8"
            strokeOpacity="0.55"
            strokeLinejoin="round"
          />
          <path
            d="M50 52 L38 42 L34 48 L42 56 L50 62 L58 56 L66 48 L62 42 Z"
            stroke="#94A3B8"
            strokeWidth="0.65"
            strokeOpacity="0.4"
            strokeLinejoin="round"
          />

          {/* Luminous Eye Brow Ridges */}
          <path
            d="M28 47 Q37 43 44 49"
            stroke="#FFFFFF"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M72 47 Q63 43 56 49"
            stroke="#FFFFFF"
            strokeWidth="1.6"
            strokeLinecap="round"
          />

          {/* Almond Eyes with dark pupil center and bright perimeter */}
          <path
            d="M29 51 Q37 47 43 51 Q37 56 29 51 Z"
            fill="#000000"
            stroke="#FFFFFF"
            strokeWidth="1.5"
          />
          <path
            d="M71 51 Q63 47 57 51 Q63 56 71 51 Z"
            fill="#000000"
            stroke="#FFFFFF"
            strokeWidth="1.5"
          />

          {/* Snout Bridge & Nose Tip */}
          <path
            d="M50 40 V72"
            stroke="#FFFFFF"
            strokeWidth="1.2"
            strokeOpacity="0.75"
            strokeLinecap="round"
          />
          <circle cx="50" cy="74" r="2.2" fill="#FFFFFF" />
        </svg>
      )}
    </div>
  );
};
