import React from 'react';

interface LogoProps {
    className?: string;
    size?: number;
}

const Logo: React.FC<LogoProps> = ({ className = "", size = 32 }) => {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 100 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={`${className} overflow-visible`}
        >
            <defs>
                {/* Triple Gradient for Richer Depth */}
                <linearGradient id="junctionGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#991B1B" />  {/* Deep Red */}
                    <stop offset="50%" stopColor="#DC2626" /> {/* Primary Red */}
                    <stop offset="100%" stopColor="#F43F5E" /> {/* Rose/Soft Orange */}
                </linearGradient>

                <filter id="logoGlow" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>

                <radialGradient id="nodeGlow" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
                    <stop offset="0%" stopColor="white" stopOpacity="1" />
                    <stop offset="100%" stopColor="white" stopOpacity="0" />
                </radialGradient>
            </defs>

            {/* Background Droplet Shape (Refined) */}
            <path
                d="M50 92C32 92 18 78 18 60C18 42 45 12 50 8C55 12 82 42 82 60C82 78 68 92 50 92Z"
                fill="url(#junctionGradient)"
                className="animate-pulse opacity-90"
            />

            {/* Interconnecting Junction Structure */}
            <g className="opacity-90">
                {/* Connection Lines (Pulse) */}
                <path
                    d="M35 65 Q50 50 65 65"
                    stroke="white"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                    className="animate-[dash_3s_linear_infinite]"
                />
                <path
                    d="M50 40 L50 75"
                    stroke="white"
                    strokeWidth="1.5"
                    strokeOpacity="0.6"
                />

                {/* Central Junction Hub */}
                <circle cx="50" cy="58" r="8" fill="white" fillOpacity="0.2" className="backdrop-blur-sm" />
                <circle cx="50" cy="58" r="4" fill="white" filter="url(#logoGlow)" />

                {/* Peripheral Nodes (Donors/Recipients) */}
                <circle cx="35" cy="65" r="3" fill="white" fillOpacity="0.8" />
                <circle cx="65" cy="65" r="3" fill="white" fillOpacity="0.8" />
                <circle cx="50" cy="40" r="3" fill="white" fillOpacity="0.8" />
                <circle cx="50" cy="75" r="3" fill="white" fillOpacity="0.8" />

                {/* Subtle Pulse Effect on Center */}
                <circle cx="50" cy="58" r="12" stroke="white" strokeWidth="1" fill="none" fillOpacity="0">
                    <animate attributeName="r" from="4" to="15" dur="2s" repeatCount="indefinite" />
                    <animate attributeName="opacity" from="0.5" to="0" dur="2s" repeatCount="indefinite" />
                </circle>
            </g>

            <style>
                {`
                @keyframes dash {
                    to {
                        stroke-dashoffset: -20;
                    }
                }
                `}
            </style>
        </svg>
    );
};

export default Logo;
