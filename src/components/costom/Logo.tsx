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

            {/* Interconnecting Junction Structure (Refined to match user preference) */}
            <g>
                {/* Connection Lines */}
                <line x1="50" y1="42" x2="50" y2="74" stroke="white" strokeWidth="2" strokeOpacity="0.8" />
                <line x1="34" y1="58" x2="66" y2="58" stroke="white" strokeWidth="2" strokeOpacity="0.8" />

                {/* Central Junction Hub with Glow */}
                <circle cx="50" cy="58" r="7" fill="white" fillOpacity="0.3" className="animate-pulse" />
                <circle cx="50" cy="58" r="4.5" fill="white" filter="url(#logoGlow)" />

                {/* Peripheral Nodes */}
                <circle cx="50" cy="42" r="3.5" fill="white" />
                <circle cx="50" cy="74" r="3.5" fill="white" />
                <circle cx="34" cy="58" r="3.5" fill="white" />
                <circle cx="66" cy="58" r="3.5" fill="white" />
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
