import React from 'react';
import {
  EmblemType,
  FrameStyle,
  Ninja,
  SummonBeast,
} from '../../types/game';
import { getNinjaStageGlowBorderClass } from '../../utils/combatPower';

export const GoldCoinIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
    <defs>
      <radialGradient id="goldCoinGrad" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#fff7b2" />
        <stop offset="45%" stopColor="#f2bf38" />
        <stop offset="85%" stopColor="#b57712" />
        <stop offset="100%" stopColor="#6e4106" />
      </radialGradient>
    </defs>
    <circle cx="16" cy="16" r="14.5" fill="url(#goldCoinGrad)" stroke="#4c2c05" strokeWidth="1.8" />
    <circle cx="16" cy="16" r="11" fill="none" stroke="#fff0a6" strokeWidth="1.2" opacity="0.85" />
    {/* Leaf swirl crest */}
    <path
      d="M19.5 11.5 C16.5 9.2, 11.5 11.2, 11.5 15.8 C11.5 19.6, 15.2 21.5, 18.2 19.8 C20.6 18.4, 20.6 15, 18.2 13.8 C16.2 12.8, 14.2 14.5, 15.2 16.5 C15.8 17.6, 17.4 17.4, 17.5 16.2 M11.5 16 L8.5 19.5 M20.5 12 L23.5 10"
      fill="none"
      stroke="#5c3305"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const SilverCoinIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
    <defs>
      <radialGradient id="silverCoinGrad" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="45%" stopColor="#cfd7e3" />
        <stop offset="85%" stopColor="#7a8596" />
        <stop offset="100%" stopColor="#3c434f" />
      </radialGradient>
    </defs>
    <circle cx="16" cy="16" r="14.5" fill="url(#silverCoinGrad)" stroke="#232830" strokeWidth="1.8" />
    <circle cx="16" cy="16" r="11" fill="none" stroke="#f5f8fc" strokeWidth="1.2" opacity="0.85" />
    <path
      d="M19.5 11.5 C16.5 9.2, 11.5 11.2, 11.5 15.8 C11.5 19.6, 15.2 21.5, 18.2 19.8 C20.6 18.4, 20.6 15, 18.2 13.8 C16.2 12.8, 14.2 14.5, 15.2 16.5 C15.8 17.6, 17.4 17.4, 17.5 16.2 M11.5 16 L8.5 19.5 M20.5 12 L23.5 10"
      fill="none"
      stroke="#363d48"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const HexButtonWatermark: React.FC = () => (
  <svg
    viewBox="0 0 180 48"
    preserveAspectRatio="none"
    className="absolute inset-0 w-full h-full pointer-events-none opacity-25"
    aria-hidden="true"
  >
    <g fill="#7c8491" stroke="#5b626e" strokeWidth="0.8">
      <polygon points="132,6 141,11 141,21 132,26 123,21 123,11" opacity="0.35" />
      <polygon points="151,6 160,11 160,21 151,26 142,21 142,11" opacity="0.65" />
      <polygon points="170,6 179,11 179,21 170,26 161,21 161,11" opacity="0.45" />
      <polygon points="141,22 150,27 150,37 141,42 132,37 132,27" opacity="0.55" />
      <polygon points="160,22 169,27 169,37 160,42 151,37 151,27" opacity="0.75" />
      <polygon points="122,22 131,27 131,37 122,42 113,37 113,27" opacity="0.2" />
    </g>
  </svg>
);

export const ParchmentMapBg: React.FC = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
    {/* Warm crimson-parchment gradient base matching the original map */}
    <div
      className="absolute inset-0"
      style={{
        background:
          'radial-gradient(ellipse at 50% 35%, #9a4f2b 0%, #6f3318 46%, #451c0c 82%, #290e05 100%)',
      }}
    />
    <svg
      viewBox="0 0 420 760"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 w-full h-full opacity-40 mix-blend-multiply"
      aria-hidden="true"
    >
      {/* Continental map borders & rivers */}
      <path
        d="M-10,160 Q70,130 130,175 T260,155 T430,190 L430,520 Q350,565 280,530 T130,560 T-10,510 Z"
        fill="#b86b3d"
        stroke="#2c1005"
        strokeWidth="2.5"
        strokeDasharray="6 4"
      />
      <path
        d="M40,220 C80,260 65,330 110,380 C145,420 110,490 160,525"
        fill="none"
        stroke="#2b0f04"
        strokeWidth="2"
        strokeDasharray="5 4"
      />
      <path
        d="M350,210 C310,265 340,340 285,405 C255,440 285,495 245,540"
        fill="none"
        stroke="#2b0f04"
        strokeWidth="2"
        strokeDasharray="5 4"
      />
      {/* Mountain peaks */}
      <g stroke="#2a0f04" strokeWidth="1.8" fill="none" opacity="0.8">
        <path d="M45,250 L60,225 L75,250 M65,250 L82,220 L98,250" />
        <path d="M290,285 L306,258 L322,285 M312,285 L330,252 L348,285" />
        <path d="M165,455 L182,428 L200,455 M190,455 L208,425 L226,455" />
        <path d="M55,475 L72,448 L90,475" />
        <path d="M320,460 L338,432 L355,460" />
      </g>
      {/* Village leaf crest watermark in map center */}
      <g transform="translate(212, 395)" opacity="0.55" stroke="#2c1005" strokeWidth="3" fill="none">
        <circle cx="0" cy="0" r="16" strokeDasharray="3 3" />
        <path d="M6,-6 C0,-10 -8,-6 -8,1 C-8,7 -2,10 3,7 C7,5 7,-1 3,-3 C0,-4 -3,-1 -1,2" />
      </g>
      {/* Authentic vintage kanji territory inscriptions */}
      <g fill="#2d1005" fontFamily="serif" fontWeight="700" opacity="0.72">
        <text x="308" y="218" fontSize="18">雷の国</text>
        <text x="304" y="236" fontSize="11">雲隠れの村</text>
        <text x="155" y="400" fontSize="20">火の国</text>
        <text x="150" y="420" fontSize="12">木ノ葉隠れの村</text>
        <text x="24" y="340" fontSize="17">風の国</text>
        <text x="20" y="358" fontSize="11">砂隠れの村</text>
        <text x="315" y="425" fontSize="16">水の国</text>
      </g>
      {/* Subtle parchment grain lines */}
      <g stroke="#2a1006" strokeWidth="0.6" opacity="0.22">
        <line x1="0" y1="290" x2="420" y2="290" />
        <line x1="0" y1="490" x2="420" y2="490" />
        <line x1="210" y1="120" x2="210" y2="620" />
      </g>
    </svg>
    {/* Vignette for deep warm drama */}
    <div
      className="absolute inset-0"
      style={{
        background:
          'radial-gradient(circle at 50% 42%, transparent 35%, rgba(18, 6, 2, 0.58) 100%)',
      }}
    />
  </div>
);

export const EmblemBadge: React.FC<{ type: EmblemType; size?: 'sm' | 'md' }> = ({ type, size = 'md' }) => {
  const dim = size === 'sm' ? 'w-5 h-5' : 'w-7 h-7';
  return (
    <div
      className={`${dim} rounded-full bg-gradient-to-b from-[#2b1f14] to-[#0c0705] border-2 border-[#e3bf66] shadow-[0_2px_6px_rgba(0,0,0,0.85)] flex items-center justify-center`}
    >
      {type === 'eye' ? (
        <svg viewBox="0 0 24 24" className="w-[75%] h-[75%]" aria-hidden="true">
          <path
            d="M2 12 C5.5 6.5, 18.5 6.5, 22 12 C18.5 17.5, 5.5 17.5, 2 12 Z"
            fill="#f7e3a8"
            stroke="#1b0e05"
            strokeWidth="1.4"
          />
          <circle cx="12" cy="12" r="4.2" fill="#9c1414" stroke="#1b0e05" strokeWidth="1.1" />
          <circle cx="12" cy="12" r="1.8" fill="#140805" />
          <circle cx="10.8" cy="10.8" r="0.8" fill="#ffffff" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="w-[75%] h-[75%]" aria-hidden="true">
          <path
            d="M12 2 L14.8 9.2 L22 12 L14.8 14.8 L12 22 L9.2 14.8 L2 12 L9.2 9.2 Z"
            fill="#e8edf5"
            stroke="#1a1d24"
            strokeWidth="1.2"
          />
          <circle cx="12" cy="12" r="2.2" fill="#23192b" />
        </svg>
      )}
    </div>
  );
};

export const NinjaPortraitArt: React.FC<{
  artKey: Ninja['artKey'];
  imageUrl?: string;
  alt?: string;
  className?: string;
}> = ({ artKey, imageUrl, alt = 'Ninja portrait', className = 'w-full h-full' }) => {
  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={alt}
        referrerPolicy="no-referrer"
        className={`${className} object-cover object-top select-none`}
        draggable={false}
      />
    );
  }
  switch (artKey) {
    case 'itachi-crimson':
      return (
        <svg viewBox="0 0 180 260" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <radialGradient id="itachiBg" cx="50%" cy="40%" r="70%">
              <stop offset="0%" stopColor="#ff5436" />
              <stop offset="45%" stopColor="#c41414" />
              <stop offset="85%" stopColor="#5c0606" />
              <stop offset="100%" stopColor="#1e0202" />
            </radialGradient>
            <linearGradient id="ribbonRed" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffdfd6" />
              <stop offset="50%" stopColor="#ff6542" />
              <stop offset="100%" stopColor="#a60f0f" />
            </linearGradient>
          </defs>
          <rect width="180" height="260" fill="url(#itachiBg)" />
          {/* Chakra glow halo */}
          <circle cx="92" cy="82" r="64" fill="#ff7347" opacity="0.32" />
          {/* Background swirling red sealing ribbons */}
          <path d="M-10,130 C30,100 140,120 190,85" stroke="url(#ribbonRed)" strokeWidth="11" fill="none" opacity="0.7" />
          <path d="M-10,185 C45,155 135,175 190,145" stroke="url(#ribbonRed)" strokeWidth="10" fill="none" opacity="0.65" />
          {/* Dark shinobi mesh & cloak */}
          <path d="M40,260 L54,132 Q90,118 128,132 L144,260 Z" fill="#1e171b" />
          <path d="M62,130 L90,175 L118,130 Z" fill="#2c2429" stroke="#110b0e" strokeWidth="2" />
          {/* Mesh lines */}
          <path d="M68,140 L105,158 M75,152 L112,136 M80,162 L98,142" stroke="#42363d" strokeWidth="1" opacity="0.6" />
          {/* Crimson cloak flaps */}
          <path d="M22,260 L48,132 L66,142 L56,260 Z" fill="#701014" stroke="#240507" strokeWidth="2" />
          <path d="M158,260 L132,132 L114,142 L124,260 Z" fill="#701014" stroke="#240507" strokeWidth="2" />
          {/* Raised hand casting jutsu */}
          <path d="M110,165 C122,155 136,156 144,166 L138,178 C126,174 114,175 104,172 Z" fill="#f3c6a8" stroke="#4a1e14" strokeWidth="1.4" />
          {/* Hair back */}
          <path d="M55,70 C48,96 52,132 58,146 L124,146 C130,128 132,96 125,70 Z" fill="#141115" />
          {/* Neck */}
          <rect x="79" y="106" width="22" height="28" rx="6" fill="#ecc0a2" />
          {/* Face */}
          <path d="M66,64 C66,46 114,46 114,64 L112,96 C110,111 98,118 90,118 C82,118 70,111 68,96 Z" fill="#f7cfb4" stroke="#5c281b" strokeWidth="1.2" />
          {/* Iconic tear-trough lines */}
          <path d="M76,88 L74,100 M104,88 L106,100" stroke="#7c4536" strokeWidth="1.3" strokeLinecap="round" />
          {/* Mangekyou Sharingan crimson eyes */}
          <ellipse cx="78" cy="82" rx="6" ry="3.4" fill="#fff4f0" />
          <circle cx="78" cy="82" r="2.7" fill="#d90f0f" />
          <circle cx="78" cy="82" r="1" fill="#110404" />
          <ellipse cx="102" cy="82" rx="6" ry="3.4" fill="#fff4f0" />
          <circle cx="102" cy="82" r="2.7" fill="#d90f0f" />
          <circle cx="102" cy="82" r="1" fill="#110404" />
          {/* Stern brows & mouth */}
          <path d="M71,76 L84,79 M109,76 L96,79" stroke="#181214" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M84,105 Q90,103 96,105" stroke="#7d3b2d" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          {/* Forehead protector headband with slash */}
          <rect x="63" y="55" width="54" height="14" rx="2" fill="#1a2234" />
          <rect x="74" y="57" width="32" height="10" rx="1.5" fill="#c7d0dc" stroke="#364152" strokeWidth="1" />
          <line x1="77" y1="62" x2="103" y2="62" stroke="#1f2530" strokeWidth="1.8" />
          {/* Spiky dark hair bangs */}
          <path
            d="M54,72 C52,42 72,28 92,28 C114,28 128,44 126,72 L120,108 L113,84 L106,66 L94,76 L86,62 L76,75 L67,86 L61,108 Z"
            fill="#151218"
          />
          {/* Foreground glowing red sealing ribbons */}
          <path d="M-8,210 C42,188 126,214 188,182" stroke="url(#ribbonRed)" strokeWidth="13" fill="none" opacity="0.92" />
          <path d="M25,148 C58,136 86,158 118,144" stroke="#fff0e0" strokeWidth="2" strokeDasharray="4 6" fill="none" opacity="0.7" />
          {/* Floating fiery embers */}
          <circle cx="32" cy="72" r="3" fill="#ffcf70" opacity="0.9" />
          <circle cx="148" cy="60" r="2.5" fill="#ff9e42" opacity="0.85" />
          <circle cx="152" cy="128" r="3.2" fill="#ffe18c" opacity="0.9" />
          <circle cx="28" cy="166" r="2.2" fill="#ffab52" opacity="0.85" />
        </svg>
      );

    case 'orochimaru-sasuke':
      return (
        <svg viewBox="0 0 180 260" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="oroBg" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#6c6296" />
              <stop offset="55%" stopColor="#352f4f" />
              <stop offset="100%" stopColor="#161224" />
            </linearGradient>
          </defs>
          <rect width="180" height="260" fill="url(#oroBg)" />
          {/* Spectral serpent coils */}
          <path d="M18,220 C-5,150 45,115 35,60 C28,25 75,18 90,42" stroke="#b9b1d4" strokeWidth="18" fill="none" opacity="0.35" strokeLinecap="round" />
          <path d="M160,235 C180,175 135,140 152,85" stroke="#998fc4" strokeWidth="14" fill="none" opacity="0.3" strokeLinecap="round" />
          {/* Orochimaru looming behind */}
          <path d="M32,190 C36,92 52,44 90,44 C128,44 148,92 150,190 Z" fill="#171422" />
          <path d="M62,64 C62,45 116,45 116,64 L112,102 C108,118 96,126 89,126 C82,126 70,118 66,102 Z" fill="#ece8f2" stroke="#4a405e" strokeWidth="1.2" />
          {/* Golden snake eyes & purple eye markings */}
          <path d="M68,84 L82,81 L78,89 Z M110,84 L96,81 L100,89 Z" fill="#6b3fa0" />
          <circle cx="77" cy="84" r="3" fill="#f5c93d" />
          <line x1="77" y1="81" x2="77" y2="87" stroke="#18121f" strokeWidth="1.2" />
          <circle cx="101" cy="84" r="3" fill="#f5c93d" />
          <line x1="101" y1="81" x2="101" y2="87" stroke="#18121f" strokeWidth="1.2" />
          {/* Hair framing Orochimaru */}
          <path d="M52,55 C60,24 120,24 128,55 L138,140 L122,126 L114,68 L90,56 L66,68 L58,126 L42,140 Z" fill="#12101a" />
          {/* Foreground Sasuke resting/bound with curse aura */}
          <path d="M24,260 L48,162 Q92,148 136,162 L160,260 Z" fill="#d9dae6" stroke="#36324d" strokeWidth="1.8" />
          {/* Purple rope belt */}
          <path d="M40,218 Q90,235 140,218" stroke="#5b348c" strokeWidth="14" fill="none" strokeLinecap="round" />
          <path d="M64,158 C64,136 116,136 116,158 L113,188 C110,202 98,210 90,210 C82,210 70,202 67,188 Z" fill="#f2d2be" stroke="#593b36" strokeWidth="1.2" />
          {/* Closed eyes */}
          <path d="M73,178 Q79,182 85,178 M95,178 Q101,182 107,178" stroke="#292238" strokeWidth="2" fill="none" strokeLinecap="round" />
          {/* Spiky dark-blue Sasuke hair */}
          <path d="M54,162 C55,126 76,118 90,122 C108,116 128,128 126,164 L115,152 L104,165 L90,148 L76,165 L65,152 Z" fill="#1a1f36" />
          {/* Violet curse aura ribbon */}
          <path d="M30,192 C72,175 110,222 152,188" stroke="#9e47c9" strokeWidth="7" fill="none" opacity="0.65" strokeLinecap="round" />
        </svg>
      );

    case 'itachi-sasuke-duo':
      return (
        <svg viewBox="0 0 180 260" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="susanooBg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6a30b8" />
              <stop offset="48%" stopColor="#e67e22" />
              <stop offset="100%" stopColor="#941717" />
            </linearGradient>
          </defs>
          <rect width="180" height="260" fill="url(#susanooBg)" />
          {/* Twin Susanoo flaming spirit silhouettes behind */}
          <path d="M12,135 Q40,38 78,60 Q68,118 85,165 Z" fill="#9f5afd" opacity="0.55" />
          <path d="M168,145 Q142,22 92,42 Q108,112 92,165 Z" fill="#ffba42" opacity="0.62" />
          {/* Susanoo glowing eyes in top background */}
          <polygon points="118,58 134,53 128,65" fill="#fff6cc" />
          <polygon points="148,58 136,53 142,65" fill="#fff6cc" />
          <polygon points="32,74 46,70 42,80" fill="#e9d5ff" />
          {/* Left brother (Sasuke) */}
          <path d="M8,260 L20,148 Q52,136 82,150 L88,260 Z" fill="#1b1520" />
          <path d="M22,165 Q52,176 74,165" stroke="#d12229" strokeWidth="5" fill="none" />
          <path d="M30,115 C30,96 72,96 72,115 L70,140 C68,150 58,156 51,156 C44,156 34,150 32,140 Z" fill="#f5ccb2" />
          <circle cx="43" cy="128" r="2.6" fill="#d90f0f" />
          <circle cx="60" cy="128" r="2.6" fill="#d90f0f" />
          <path d="M22,124 C22,92 42,84 52,88 C66,84 80,96 78,124 L68,112 L58,124 L48,109 L36,124 Z" fill="#141624" />
          {/* Right brother (Itachi) */}
          <path d="M84,260 L96,136 Q130,122 164,138 L174,260 Z" fill="#1b141a" />
          <path d="M104,156 Q130,170 154,156" stroke="#c81e24" strokeWidth="6" fill="none" />
          <path d="M104,96 C104,76 150,76 150,96 L147,124 C144,136 134,142 127,142 C120,142 110,136 107,124 Z" fill="#f5ccb2" />
          <circle cx="118" cy="111" r="2.8" fill="#d90f0f" />
          <circle cx="136" cy="111" r="2.8" fill="#d90f0f" />
          <path d="M116,118 L114,128 M138,118 L140,128" stroke="#7d473a" strokeWidth="1.2" />
          <path d="M96,112 C94,76 112,64 128,64 C146,64 158,80 156,114 L148,136 L142,102 L127,92 L112,104 L106,136 Z" fill="#141118" />
          {/* Golden chakra spark particles */}
          <circle cx="92" cy="96" r="3" fill="#ffef99" />
          <circle cx="156" cy="48" r="2.5" fill="#ffd466" />
          <circle cx="26" cy="54" r="2.5" fill="#d8b4fe" />
        </svg>
      );

    case 'sasuke-taka':
      return (
        <svg viewBox="0 0 180 260" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <radialGradient id="takaBg" cx="50%" cy="42%" r="70%">
              <stop offset="0%" stopColor="#c05cff" />
              <stop offset="50%" stopColor="#5b1c9e" />
              <stop offset="100%" stopColor="#140624" />
            </radialGradient>
          </defs>
          <rect width="180" height="260" fill="url(#takaBg)" />
          {/* Electric lightning arcs */}
          <path d="M18,32 L46,78 L30,92 L62,146" stroke="#f0d9ff" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M162,48 L130,96 L146,112 L116,162" stroke="#e2b8ff" strokeWidth="3" fill="none" strokeLinecap="round" />
          {/* White shinobi shirt & purple rope waist */}
          <path d="M44,260 L56,128 Q90,118 124,128 L138,260 Z" fill="#eef0f7" stroke="#2c1d45" strokeWidth="1.6" />
          <path d="M68,128 L90,164 L112,128 Z" fill="#f4ccb2" />
          <path d="M48,196 Q90,214 134,196 L140,260 L42,260 Z" fill="#2d2747" />
          <path d="M48,194 Q90,212 134,194" stroke="#6d3eb5" strokeWidth="12" fill="none" strokeLinecap="round" />
          {/* Face */}
          <path d="M68,66 C68,48 112,48 112,66 L110,96 C108,110 98,117 90,117 C82,117 72,110 70,96 Z" fill="#f7d2ba" />
          <circle cx="80" cy="84" r="2.7" fill="#d90f0f" />
          <circle cx="100" cy="84" r="2.7" fill="#d90f0f" />
          <path d="M72,78 L86,81 M108,78 L94,81" stroke="#181224" strokeWidth="2.2" />
          {/* Spiky dark-indigo hair */}
          <path d="M52,78 L62,44 L76,28 L92,38 L108,24 L120,44 L132,74 L116,66 L104,80 L90,62 L76,80 L64,66 Z" fill="#17182e" />
          {/* Chidori glowing sphere on left hand */}
          <circle cx="136" cy="176" r="22" fill="#d8b4fe" opacity="0.55" />
          <circle cx="136" cy="176" r="11" fill="#ffffff" />
        </svg>
      );

    case 'shadow-blade':
      return (
        <svg viewBox="0 0 180 260" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="shadowBg" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#352040" />
              <stop offset="55%" stopColor="#1b1024" />
              <stop offset="100%" stopColor="#09050d" />
            </linearGradient>
          </defs>
          <rect width="180" height="260" fill="url(#shadowBg)" />
          {/* Glowing golden-violet crescent aura */}
          <circle cx="90" cy="195" r="72" fill="#f5c747" opacity="0.22" />
          {/* Flowing dark cloak & hair */}
          <path d="M24,260 C28,150 48,70 92,55 C136,70 156,150 162,260 Z" fill="#1c1424" />
          {/* Pale face with dark shinobi markings */}
          <path d="M68,78 C68,60 112,60 112,78 L110,108 C108,120 98,128 90,128 C82,128 72,120 70,108 Z" fill="#f0e8f5" />
          <path d="M72,94 L85,96 M108,94 L95,96" stroke="#361447" strokeWidth="2.4" />
          <circle cx="79" cy="96" r="2.4" fill="#c026d3" />
          <circle cx="101" cy="96" r="2.4" fill="#c026d3" />
          {/* Diagonal blazing violet chakra blade */}
          <line x1="12" y1="186" x2="168" y2="118" stroke="#e879f9" strokeWidth="14" opacity="0.45" strokeLinecap="round" />
          <line x1="14" y1="186" x2="166" y2="118" stroke="#ffffff" strokeWidth="5.5" strokeLinecap="round" />
          {/* Bandaged shinobi arm */}
          <path d="M46,192 L126,158" stroke="#ded6e8" strokeWidth="14" strokeLinecap="round" opacity="0.85" />
        </svg>
      );

    case 'minato-flash':
      return (
        <svg viewBox="0 0 180 260" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <radialGradient id="minatoBg" cx="50%" cy="38%" r="70%">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="48%" stopColor="#ca8a04" />
              <stop offset="100%" stopColor="#3b2104" />
            </radialGradient>
          </defs>
          <rect width="180" height="260" fill="url(#minatoBg)" />
          {/* Golden flash speed lines */}
          <path d="M12,64 L168,28 M8,142 L174,108" stroke="#fef9c3" strokeWidth="3.5" opacity="0.55" />
          {/* White Hokage cloak with crimson flame hem */}
          <path d="M26,260 L48,130 Q90,118 132,130 L156,260 Z" fill="#f8fafc" stroke="#78350f" strokeWidth="2" />
          <path d="M30,240 L48,212 L68,242 L90,210 L114,242 L134,212 L152,240 L156,260 L26,260 Z" fill="#dc2626" />
          {/* Leaf Jonin vest */}
          <path d="M64,132 L116,132 L110,200 L70,200 Z" fill="#2d5a3c" />
          {/* Face */}
          <path d="M68,66 C68,48 112,48 112,66 L110,98 C108,112 98,118 90,118 C82,118 72,112 70,98 Z" fill="#f8d2b6" />
          <circle cx="80" cy="86" r="2.8" fill="#2563eb" />
          <circle cx="100" cy="86" r="2.8" fill="#2563eb" />
          {/* Spiky golden hair */}
          <path d="M50,74 L58,36 L76,22 L90,34 L106,20 L122,38 L132,74 L118,62 L106,76 L90,56 L74,76 L62,62 Z" fill="#facc15" stroke="#a16207" strokeWidth="1.5" />
          {/* Headband */}
          <rect x="65" y="57" width="50" height="12" rx="2" fill="#1e293b" />
          <rect x="76" y="59" width="28" height="8" rx="1" fill="#cbd5e1" />
        </svg>
      );

    case 'jiraiya-sage':
      return (
        <svg viewBox="0 0 180 260" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <radialGradient id="jiraiyaBg" cx="50%" cy="40%" r="72%">
              <stop offset="0%" stopColor="#fb923c" />
              <stop offset="55%" stopColor="#9a3412" />
              <stop offset="100%" stopColor="#2e0c05" />
            </radialGradient>
          </defs>
          <rect width="180" height="260" fill="url(#jiraiyaBg)" />
          {/* Big scroll on back */}
          <rect x="16" y="106" width="148" height="30" rx="12" fill="#991b1b" stroke="#450a0a" strokeWidth="2.5" />
          <rect x="26" y="109" width="128" height="24" rx="8" fill="#fef3c7" opacity="0.85" />
          {/* Wild white-silver mane */}
          <path d="M30,185 L44,50 L72,22 L90,36 L108,22 L136,50 L150,185 Z" fill="#f1f5f9" stroke="#64748b" strokeWidth="1.5" />
          {/* Crimson haori */}
          <path d="M36,260 L54,132 Q90,122 126,132 L144,260 Z" fill="#b91c1c" stroke="#450a0a" strokeWidth="2" />
          <path d="M68,132 L112,132 L106,240 L74,240 Z" fill="#3f6212" />
          {/* Face with red sage tears */}
          <path d="M68,68 C68,50 112,50 112,68 L110,98 C108,112 98,118 90,118 C82,118 72,112 70,98 Z" fill="#f5caa8" />
          <path d="M77,90 L75,112 M103,90 L105,112" stroke="#dc2626" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="80" cy="84" r="2.6" fill="#1e293b" />
          <circle cx="100" cy="84" r="2.6" fill="#1e293b" />
          {/* Horned Oil headband */}
          <rect x="74" y="50" width="32" height="16" rx="2" fill="#cbd5e1" stroke="#334155" strokeWidth="1.5" />
          <text x="90" y="62" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1e293b">油</text>
        </svg>
      );

    case 'deva-path':
      return (
        <svg viewBox="0 0 180 260" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <radialGradient id="devaBg" cx="50%" cy="38%" r="72%">
              <stop offset="0%" stopColor="#94a3b8" />
              <stop offset="52%" stopColor="#334155" />
              <stop offset="100%" stopColor="#0f172a" />
            </radialGradient>
          </defs>
          <rect width="180" height="260" fill="url(#devaBg)" />
          {/* Akatsuki black cloak with red clouds & high collar */}
          <path d="M24,260 L48,125 Q90,115 132,125 L156,260 Z" fill="#18181b" stroke="#09090b" strokeWidth="2" />
          <path d="M44,128 L64,104 L116,104 L136,128 L112,148 L68,148 Z" fill="#1e1b24" stroke="#991b1b" strokeWidth="2" />
          <ellipse cx="64" cy="200" rx="14" ry="8" fill="#dc2626" opacity="0.9" />
          <ellipse cx="118" cy="222" rx="12" ry="7" fill="#dc2626" opacity="0.9" />
          {/* Neck */}
          <rect x="78" y="106" width="24" height="24" fill="#f3ccb0" />
          {/* Face */}
          <path d="M68,66 C68,48 112,48 112,66 L110,98 C108,112 98,118 90,118 C82,118 72,112 70,98 Z" fill="#f5d0b5" />
          {/* Rinnegan purple rippled eyes */}
          <circle cx="80" cy="84" r="4.8" fill="#d8b4fe" stroke="#3b0764" strokeWidth="1.2" />
          <circle cx="80" cy="84" r="2.6" fill="none" stroke="#581c87" strokeWidth="0.9" />
          <circle cx="80" cy="84" r="1" fill="#3b0764" />
          <circle cx="100" cy="84" r="4.8" fill="#d8b4fe" stroke="#3b0764" strokeWidth="1.2" />
          <circle cx="100" cy="84" r="2.6" fill="none" stroke="#581c87" strokeWidth="0.9" />
          <circle cx="100" cy="84" r="1" fill="#3b0764" />
          {/* Nose bridge & lip piercings */}
          <circle cx="86" cy="94" r="1.4" fill="#1e293b" />
          <circle cx="94" cy="94" r="1.4" fill="#1e293b" />
          <circle cx="85" cy="110" r="1.4" fill="#1e293b" />
          <circle cx="95" cy="110" r="1.4" fill="#1e293b" />
          {/* Spiky orange hair */}
          <path d="M50,74 L58,36 L76,22 L90,34 L106,20 L122,38 L132,74 L118,62 L106,76 L90,56 L74,76 L62,62 Z" fill="#ea580c" stroke="#7c2d12" strokeWidth="1.5" />
          {/* Rain slashed headband */}
          <rect x="65" y="57" width="50" height="12" rx="2" fill="#1e293b" />
          <rect x="76" y="59" width="28" height="8" rx="1" fill="#cbd5e1" />
          <line x1="79" y1="63" x2="101" y2="63" stroke="#1e293b" strokeWidth="1.6" />
        </svg>
      );

    case 'choji-akimichi':
      return (
        <svg viewBox="0 0 180 260" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <radialGradient id="chojiBg" cx="50%" cy="40%" r="72%">
              <stop offset="0%" stopColor="#c084fc" />
              <stop offset="55%" stopColor="#6b21a8" />
              <stop offset="100%" stopColor="#2e1065" />
            </radialGradient>
          </defs>
          <rect width="180" height="260" fill="url(#chojiBg)" />
          {/* Wild brown spiky hair */}
          <path d="M30,118 L40,56 L58,28 L78,40 L90,20 L102,40 L122,28 L140,56 L150,118 Z" fill="#92400e" stroke="#451a03" strokeWidth="2" />
          {/* Crimson armor torso */}
          <path d="M24,260 L44,132 Q90,120 136,132 L156,260 Z" fill="#b91c1c" stroke="#450a0a" strokeWidth="2" />
          <rect x="62" y="138" width="56" height="44" rx="4" fill="#fef3c7" stroke="#451a03" strokeWidth="1.8" />
          <text x="90" y="168" textAnchor="middle" fontSize="26" fontWeight="bold" fill="#1c1917">食</text>
          {/* Round friendly face */}
          <ellipse cx="90" cy="92" rx="30" ry="28" fill="#f7cfb0" stroke="#5c281b" strokeWidth="1.4" />
          {/* Red cheek spirals */}
          <circle cx="70" cy="98" r="5" fill="none" stroke="#dc2626" strokeWidth="2" />
          <circle cx="110" cy="98" r="5" fill="none" stroke="#dc2626" strokeWidth="2" />
          <circle cx="79" cy="86" r="2.8" fill="#1c1917" />
          <circle cx="101" cy="86" r="2.8" fill="#1c1917" />
          <path d="M84,104 Q90,110 96,104" stroke="#7c2d12" strokeWidth="2" fill="none" strokeLinecap="round" />
          {/* Forehead headband */}
          <rect x="58" y="66" width="64" height="14" rx="3" fill="#1e293b" />
          <rect x="74" y="68" width="32" height="10" rx="2" fill="#cbd5e1" />
        </svg>
      );

    case 'kakashi-jonin':
      return (
        <svg viewBox="0 0 180 260" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <radialGradient id="kakashiBg" cx="50%" cy="38%" r="72%">
              <stop offset="0%" stopColor="#60a5fa" />
              <stop offset="55%" stopColor="#1e3a8a" />
              <stop offset="100%" stopColor="#090d16" />
            </radialGradient>
          </defs>
          <rect width="180" height="260" fill="url(#kakashiBg)" />
          <path d="M36,260 L54,132 Q90,120 126,132 L144,260 Z" fill="#2d5a3c" stroke="#0f291e" strokeWidth="2" />
          <path d="M68,132 L112,132 L106,250 L74,250 Z" fill="#1e293b" />
          <path d="M68,66 C68,48 112,48 112,66 L110,98 C108,112 98,118 90,118 C82,118 72,112 70,98 Z" fill="#f5d0b5" />
          {/* Dark face mask */}
          <path d="M69,88 L111,88 L109,106 C106,115 97,119 90,119 C83,119 74,115 71,106 Z" fill="#1e293b" />
          <circle cx="80" cy="81" r="2.7" fill="#111827" />
          {/* Tilted Konoha headband over left eye */}
          <path d="M64,58 L116,74 L113,86 L62,70 Z" fill="#1e293b" />
          <rect x="78" y="64" width="26" height="9" rx="1.5" transform="rotate(15 91 68)" fill="#cbd5e1" />
          {/* Spiky silver hair */}
          <path d="M50,74 L58,36 L76,20 L92,32 L110,18 L124,40 L132,74 L116,60 L100,72 L86,54 L72,70 Z" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.5" />
        </svg>
      );

    case 'zabuza-mist':
      return (
        <svg viewBox="0 0 180 260" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <radialGradient id="zabuzaBg" cx="50%" cy="38%" r="72%">
              <stop offset="0%" stopColor="#64748b" />
              <stop offset="55%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#090d16" />
            </radialGradient>
          </defs>
          <rect width="180" height="260" fill="url(#zabuzaBg)" />
          {/* Executioner's Blade silhouette */}
          <path d="M124,20 L154,20 L146,195 L124,195 Z" fill="#94a3b8" stroke="#0f172a" strokeWidth="2" />
          <circle cx="139" cy="65" r="8" fill="#1e293b" />
          {/* Sleeveless mist vest */}
          <path d="M40,260 L54,132 Q90,120 126,132 L140,260 Z" fill="#0f172a" stroke="#334155" strokeWidth="2" />
          {/* Bandaged face */}
          <path d="M68,66 C68,48 112,48 112,66 L110,98 C108,112 98,118 90,118 C82,118 72,112 70,98 Z" fill="#d6b399" />
          <path d="M68,86 L112,86 L110,114 Q90,122 70,114 Z" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="1.2" />
          <circle cx="80" cy="79" r="2.7" fill="#111827" />
          <circle cx="100" cy="79" r="2.7" fill="#111827" />
          {/* Tilted Mist headband */}
          <path d="M64,56 L116,66 L114,78 L62,68 Z" fill="#1e293b" />
          <rect x="78" y="61" width="24" height="9" rx="1.5" transform="rotate(10 90 65)" fill="#cbd5e1" />
          {/* Spiky dark hair */}
          <path d="M58,64 L64,34 L82,22 L94,32 L108,22 L120,42 L122,64 Z" fill="#1e293b" stroke="#090d16" strokeWidth="1.5" />
        </svg>
      );

    case 'haku-mist':
      return (
        <svg viewBox="0 0 180 260" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <radialGradient id="hakuBg" cx="50%" cy="38%" r="72%">
              <stop offset="0%" stopColor="#a5f3fc" />
              <stop offset="55%" stopColor="#0e7490" />
              <stop offset="100%" stopColor="#082f49" />
            </radialGradient>
          </defs>
          <rect width="180" height="260" fill="url(#hakuBg)" />
          {/* Crystalline Ice Mirrors behind */}
          <polygon points="22,40 50,24 54,132 20,148" fill="#e0f2fe" opacity="0.38" stroke="#bae6fd" strokeWidth="1.5" />
          <polygon points="158,40 130,24 126,132 160,148" fill="#e0f2fe" opacity="0.38" stroke="#bae6fd" strokeWidth="1.5" />
          {/* Teal shinobi haori & sash */}
          <path d="M38,260 L54,132 Q90,120 126,132 L142,260 Z" fill="#115e59" stroke="#042f2e" strokeWidth="2" />
          <path d="M68,132 L112,132 L104,195 L76,195 Z" fill="#f5f5f4" />
          {/* Long dark hair */}
          <path d="M56,56 C52,98 54,142 60,162 L120,162 C126,142 128,98 124,56 Z" fill="#18181b" />
          {/* Face */}
          <path d="M68,66 C68,48 112,48 112,66 L110,98 C108,112 98,118 90,118 C82,118 72,112 70,98 Z" fill="#fde2cc" />
          <circle cx="80" cy="84" r="2.6" fill="#1e293b" />
          <circle cx="100" cy="84" r="2.6" fill="#1e293b" />
          <path d="M85,103 Q90,105 95,103" stroke="#9a3412" strokeWidth="1.4" fill="none" />
          {/* Mist headband */}
          <rect x="64" y="54" width="52" height="12" rx="2" fill="#1e293b" />
          <rect x="76" y="56" width="28" height="8" rx="1" fill="#cbd5e1" />
          {/* Bun & framing strands */}
          <circle cx="90" cy="36" r="14" fill="#18181b" />
          <path d="M64,58 L58,130 L70,118 L70,66 Z M116,58 L122,130 L110,118 L110,66 Z" fill="#18181b" />
        </svg>
      );

    case 'neji-genin':
      return (
        <img
          src="/assets/aistudio/image_5e95dcf4.png"
          alt={alt}
          className={`${className} object-cover object-top select-none`}
          draggable={false}
        />
      );

    case 'kiba-genin':
      return (
        <img
          src="/assets/aistudio/image_c946fc60.png"
          alt={alt}
          className={`${className} object-cover object-top select-none`}
          draggable={false}
        />
      );

    case 'temari-genin':
      return (
        <img
          src="/assets/aistudio/image_8321186b.png"
          alt={alt}
          className={`${className} object-cover object-top select-none`}
          draggable={false}
        />
      );

    case 'hinata-genin':
      return (
        <img
          src="/assets/aistudio/image_7b90fe26.png"
          alt={alt}
          className={`${className} object-cover object-top select-none`}
          draggable={false}
        />
      );

    case 'rock-lee-genin':
      return (
        <img
          src="/assets/aistudio/image_70150197.png"
          alt={alt}
          className={`${className} object-cover object-top select-none`}
          draggable={false}
        />
      );

    case 'kankuro-genin':
      return (
        <img
          src="/assets/aistudio/image_f9b218ce.png"
          alt={alt}
          className={`${className} object-cover object-top select-none`}
          draggable={false}
        />
      );

    case 'gaara-genin':
      return (
        <img
          src="/assets/aistudio/image_aef8be57.png"
          alt={alt}
          className={`${className} object-cover object-top select-none`}
          draggable={false}
        />
      );

    case 'dosu-genin':
      return (
        <img
          src="/assets/aistudio/image_f1bca0d4.png"
          alt={alt}
          className={`${className} object-cover object-top select-none`}
          draggable={false}
        />
      );

    case 'zaku-genin':
      return (
        <img
          src="/assets/aistudio/image_991b9684.png"
          alt={alt}
          className={`${className} object-cover object-top select-none`}
          draggable={false}
        />
      );

    case 'kin-genin':
      return (
        <img
          src="/assets/aistudio/image_29a29682.png"
          alt={alt}
          className={`${className} object-cover object-top select-none`}
          draggable={false}
        />
      );

    case 'kabuto-genin':
      return (
        <img
          src="/assets/aistudio/image_f63f426d.png"
          alt={alt}
          className={`${className} object-cover object-top select-none`}
          draggable={false}
        />
      );

    case 'gaara-ii':
      return (
        <img
          src="/assets/aistudio/image_ebd514f7.png"
          alt={alt}
          className={`${className} object-cover object-top select-none`}
          draggable={false}
        />
      );

    case 'gaara-iii':
      return (
        <img
          src="/assets/aistudio/image_189bcee8.png"
          alt={alt}
          className={`${className} object-cover object-top select-none`}
          draggable={false}
        />
      );

    case 'jiraiya':
      return (
        <img
          src="/assets/aistudio/image_a7e8a6b4.png"
          alt={alt}
          className={`${className} object-cover object-top select-none`}
          draggable={false}
        />
      );

    case 'shikamaru':
      return (
        <img
          src="/assets/aistudio/image_9c390095.png"
          alt={alt}
          className={`${className} object-cover object-top select-none`}
          draggable={false}
        />
      );

    case 'shino':
      return (
        <img
          src="/assets/aistudio/image_4da9c028.png"
          alt={alt}
          className={`${className} object-cover object-top select-none`}
          draggable={false}
        />
      );

    case 'orochimaru':
      return (
        <img
          src="/assets/aistudio/image_b21c3936.png"
          alt={alt}
          className={`${className} object-cover object-top select-none`}
          draggable={false}
        />
      );

    case 'edo-hashirama':
      return (
        <img
          src="/assets/aistudio/image_9323cab7.png"
          alt={alt}
          className={`${className} object-cover object-top select-none`}
          draggable={false}
        />
      );

    case 'edo-tobirama':
      return (
        <img
          src="/assets/aistudio/image_9b5763df.png"
          alt={alt}
          className={`${className} object-cover object-top select-none`}
          draggable={false}
        />
      );

    case 'kakashi-ii':
      return (
        <img
          src="/assets/aistudio/image_ede53e9c.png"
          alt={alt}
          className={`${className} object-cover object-top select-none`}
          draggable={false}
        />
      );

    case 'kakashi-iii':
      return (
        <img
          src="/assets/aistudio/image_54279b86.png"
          alt={alt}
          className={`${className} object-cover object-top select-none`}
          draggable={false}
        />
      );

    case 'sakura-iii':
      return (
        <img
          src="/assets/aistudio/image_86abcb57.png"
          alt={alt}
          className={`${className} object-cover object-top select-none`}
          draggable={false}
        />
      );

    case 'leaf-soldier':
      return (
        <img
          src="/assets/aistudio/image_12691fa4.png"
          alt={alt}
          className={`${className} object-cover object-top select-none`}
          draggable={false}
        />
      );

    case 'bandit':
      return (
        <img
          src="/assets/aistudio/image_bb680068.png"
          alt={alt}
          className={`${className} object-cover object-top select-none`}
          draggable={false}
        />
      );

    case 'sarutobi':
      return (
        <img
          src="/assets/aistudio/image_592ad6d5.png"
          alt={alt}
          className={`${className} object-cover object-top select-none`}
          draggable={false}
        />
      );

    case 'itachi':
      return (
        <img
          src="/assets/aistudio/image_492ca3bd.png"
          alt={alt}
          className={`${className} object-cover object-top select-none`}
          draggable={false}
        />
      );

    case 'kisame':
      return (
        <img
          src="/assets/aistudio/image_fba8a21f.png"
          alt={alt}
          className={`${className} object-cover object-top select-none`}
          draggable={false}
        />
      );

    case 'might-guy':
      return (
        <img
          src="/assets/aistudio/image_1faeb817.png"
          alt={alt}
          className={`${className} object-cover object-top select-none`}
          draggable={false}
        />
      );

    case 'tsunade':
      return (
        <img
          src="/assets/aistudio/image_6e481d32.png"
          alt={alt}
          className={`${className} object-cover object-top select-none`}
          draggable={false}
        />
      );

    case 'kimimaro':
      return (
        <img
          src="/assets/aistudio/image_1229c2f4.png"
          alt={alt}
          className={`${className} object-cover object-top select-none`}
          draggable={false}
        />
      );

    case 'sakon':
      return (
        <img
          src="/assets/aistudio/image_434557f4.png"
          alt={alt}
          className={`${className} object-cover object-top select-none`}
          draggable={false}
        />
      );

    case 'jirobo':
      return (
        <img
          src="/assets/aistudio/image_6db1705b.png"
          alt={alt}
          className={`${className} object-cover object-top select-none`}
          draggable={false}
        />
      );

    case 'kidomaru':
      return (
        <img
          src="/assets/aistudio/image_531ffa03.png"
          alt={alt}
          className={`${className} object-cover object-top select-none`}
          draggable={false}
        />
      );

    case 'tayuya':
      return (
        <img
          src="/assets/aistudio/image_7168a448.png"
          alt={alt}
          className={`${className} object-cover object-top select-none`}
          draggable={false}
        />
      );

    case 'deidara':
      return (
        <img
          src="/assets/aistudio/image_7923affa.png"
          alt={alt}
          className={`${className} object-cover object-top select-none`}
          draggable={false}
        />
      );

    case 'sasori':
      return (
        <img
          src="/assets/aistudio/image_57679b67.png"
          alt={alt}
          className={`${className} object-cover object-top select-none`}
          draggable={false}
        />
      );

    case 'chiyo':
      return (
        <img
          src="/assets/aistudio/image_5e29bf91.png"
          alt={alt}
          className={`${className} object-cover object-top select-none`}
          draggable={false}
        />
      );

    case 'tsunade-sannin':
    default:
      return (
        <svg viewBox="0 0 180 260" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <radialGradient id="tsunadeBg" cx="50%" cy="40%" r="72%">
              <stop offset="0%" stopColor="#34d399" />
              <stop offset="52%" stopColor="#047857" />
              <stop offset="100%" stopColor="#052e16" />
            </radialGradient>
          </defs>
          <rect width="180" height="260" fill="url(#tsunadeBg)" />
          {/* Emerald chakra aura */}
          <circle cx="90" cy="110" r="68" fill="#6ee7b7" opacity="0.28" />
          {/* Blonde twin tails */}
          <path d="M44,80 L30,196 L56,184 Z M136,80 L150,196 L124,184 Z" fill="#fde047" stroke="#a16207" strokeWidth="1.5" />
          {/* Emerald haori */}
          <path d="M34,260 L54,132 Q90,120 126,132 L146,260 Z" fill="#15803d" stroke="#052e16" strokeWidth="2" />
          <path d="M68,132 L112,132 L106,250 L74,250 Z" fill="#9ca3af" />
          {/* First Hokage jade crystal necklace */}
          <polygon points="90,136 95,148 90,156 85,148" fill="#2dd4bf" stroke="#064e3b" strokeWidth="1.2" />
          {/* Face */}
          <path d="M68,66 C68,48 112,48 112,66 L110,98 C108,112 98,118 90,118 C82,118 72,112 70,98 Z" fill="#fce0c8" />
          {/* Byakugo diamond mark on forehead */}
          <polygon points="90,62 94,69 90,76 86,69" fill="#6d28d9" />
          <circle cx="80" cy="86" r="2.7" fill="#92400e" />
          <circle cx="100" cy="86" r="2.7" fill="#92400e" />
          {/* Blonde hair crown */}
          <path d="M56,74 C56,36 124,36 124,74 L112,62 L90,56 L68,62 Z" fill="#fde047" stroke="#a16207" strokeWidth="1.5" />
        </svg>
      );
  }
};

export const OrnateNinjaCard: React.FC<{
  ninja: Ninja;
  size: 'hero' | 'hero-lg' | 'medium' | 'small' | 'thumb';
  onClick?: () => void;
  showCenterSeal?: boolean;
  className?: string;
}> = ({ ninja, size, onClick, showCenterSeal = false, className = '' }) => {
  const frameStyles: Record<FrameStyle, { border: string; glow: string; corner: string }> = {
    'crimson-gold': {
      border: 'border-[#f5d068]',
      glow: 'shadow-[0_0_24px_rgba(234,88,12,0.55),0_10px_22px_rgba(0,0,0,0.85)]',
      corner: '#fde68a',
    },
    gold: {
      border: 'border-[#e5be5c]',
      glow: 'shadow-[0_6px_18px_rgba(0,0,0,0.82)]',
      corner: '#f7d678',
    },
    purple: {
      border: 'border-[#a855f7]',
      glow: 'shadow-[0_0_12px_rgba(168,85,247,0.5),0_6px_14px_rgba(0,0,0,0.8)]',
      corner: '#d8b4fe',
    },
    'violet-dark': {
      border: 'border-[#c084fc]',
      glow: 'shadow-[0_6px_14px_rgba(0,0,0,0.85)]',
      corner: '#e9d5ff',
    },
    green: {
      border: 'border-[#22c55e]',
      glow: 'shadow-[0_6px_16px_rgba(22,163,74,0.45)]',
      corner: '#86efac',
    },
  };

  const fs = frameStyles[ninja.frameStyle];
  const hasCustomCardImage = Boolean(ninja.imageUrl);
  const evoStage = ninja.evolutionStage ?? 1;
  const levelBorderClass = getNinjaStageGlowBorderClass(evoStage);
  const dimClass =
    size === 'hero-lg'
      ? 'w-[145px] h-[214px]'
      : size === 'hero'
        ? 'w-[126px] h-[186px]'
        : size === 'medium'
          ? 'w-[96px] h-[144px]'
          : size === 'small'
            ? 'w-[68px] h-[100px]'
            : 'w-[56px] h-[76px]';

  const cardInner = (
    <>
      {/* Inner artwork clipped cleanly */}
      <div className="w-full h-full overflow-hidden rounded-[3px] relative">
        <NinjaPortraitArt artKey={ninja.artKey} imageUrl={ninja.imageUrl} alt={ninja.name} />
        {/* Inner golden filigree vignette for procedural cards */}
        {!hasCustomCardImage && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              boxShadow: 'inset 0 0 0 1.5px rgba(255,235,170,0.45), inset 0 -18px 20px rgba(0,0,0,0.55)',
            }}
          />
        )}
      </div>

      {/* Ornate gold scrollwork corners for hero & medium procedural cards */}
      {!hasCustomCardImage && (size === 'hero' || size === 'hero-lg' || size === 'medium') && (
        <>
          <svg
            viewBox="0 0 40 40"
            className="w-6 h-6 absolute -top-1.5 -left-1.5 pointer-events-none drop-shadow"
            aria-hidden="true"
          >
            <path d="M4,28 C4,10 10,4 28,4" fill="none" stroke={fs.corner} strokeWidth="3" strokeLinecap="round" />
            <circle cx="9" cy="9" r="3" fill={fs.corner} />
          </svg>
          <svg
            viewBox="0 0 40 40"
            className="w-6 h-6 absolute -bottom-1.5 -left-1.5 pointer-events-none drop-shadow"
            aria-hidden="true"
          >
            <path d="M4,12 C4,30 10,36 28,36" fill="none" stroke={fs.corner} strokeWidth="3" strokeLinecap="round" />
          </svg>
        </>
      )}

      {/* Top-left gold coin seal on the featured hero card */}
      {showCenterSeal && (
        <div className="absolute -top-2 -left-2 z-10 pointer-events-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
          <GoldCoinIcon className="w-7 h-7" />
        </div>
      )}

      {/* Bottom-right Eye or Shuriken emblem badge (skip if custom card image already includes emblem) */}
      {!hasCustomCardImage && size !== 'thumb' && (
        <div className="absolute -bottom-1.5 -right-1.5 z-10 pointer-events-none">
          <EmblemBadge type={ninja.emblem} size={size === 'small' ? 'sm' : 'md'} />
        </div>
      )}
    </>
  );

  const baseClassName = `relative ${dimClass} rounded-[4px] ${levelBorderClass} overflow-visible bg-[#180d09] ${className}`;

  if (!onClick) {
    return <div className={baseClassName}>{cardInner}</div>;
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`${baseClassName} transition-transform duration-200 hover:brightness-110 active:scale-95 focus-visible:outline-2 focus-visible:outline-amber-300`}
      aria-label={ninja.name}
    >
      {cardInner}
    </button>
  );
};

export const NinjaPugMascot: React.FC<{ onClick?: () => void }> = ({ onClick }) => (
  <button
    type="button"
    onClick={onClick}
    title="Pakkun — Tap for Shinobi Tip!"
    className="group relative w-[54px] h-[64px] focus-visible:outline-2 focus-visible:outline-amber-300 transition-transform duration-150 hover:scale-105 active:scale-95"
  >
    <svg viewBox="0 0 90 105" className="w-full h-full drop-shadow-[0_3px_5px_rgba(0,0,0,0.85)]" aria-hidden="true">
      {/* White outline sticker silhouette */}
      <g stroke="#ffffff" strokeWidth="5" strokeLinejoin="round" fill="none">
        <ellipse cx="45" cy="44" rx="28" ry="23" />
        <path d="M25,65 Q24,96 45,98 Q66,96 65,65 Z" />
      </g>
      {/* Body */}
      <path d="M26,64 Q24,96 45,98 Q66,96 64,64 Z" fill="#8b5a34" stroke="#2d1709" strokeWidth="2.5" />
      {/* Blue vest collar */}
      <path d="M31,66 Q45,76 59,66 L55,82 Q45,86 35,82 Z" fill="#2c4875" stroke="#182640" strokeWidth="2" />
      {/* Bandaged front paw */}
      <rect x="33" y="80" width="12" height="17" rx="4" fill="#e6d3bd" stroke="#2d1709" strokeWidth="2" />
      <line x1="33" y1="86" x2="45" y2="86" stroke="#8b7765" strokeWidth="1.5" />
      <line x1="33" y1="91" x2="45" y2="91" stroke="#8b7765" strokeWidth="1.5" />
      {/* Ears */}
      <path d="M22,34 Q10,40 16,54 Q24,52 26,42 Z" fill="#3a2415" stroke="#1e1108" strokeWidth="2" />
      <path d="M68,34 Q80,40 74,54 Q66,52 64,42 Z" fill="#3a2415" stroke="#1e1108" strokeWidth="2" />
      {/* Head */}
      <ellipse cx="45" cy="45" rx="25" ry="21" fill="#9c673e" stroke="#2d1709" strokeWidth="2.4" />
      {/* Blue ninja headband */}
      <path d="M22,35 Q45,25 68,35 L66,42 Q45,33 24,42 Z" fill="#2b4570" stroke="#15243d" strokeWidth="2" />
      <rect x="34" y="29" width="22" height="10" rx="2" fill="#cbd5e1" stroke="#334155" strokeWidth="1.5" />
      <path d="M40,34 L50,34" stroke="#334155" strokeWidth="1.6" />
      {/* Dark muzzle */}
      <ellipse cx="45" cy="54" rx="14" ry="10" fill="#4f3320" />
      {/* Eyes */}
      <circle cx="35" cy="45" r="4.5" fill="#ffffff" stroke="#1f1108" strokeWidth="1.4" />
      <circle cx="36" cy="45" r="2.2" fill="#1f1108" />
      <circle cx="55" cy="45" r="4.5" fill="#ffffff" stroke="#1f1108" strokeWidth="1.4" />
      <circle cx="54" cy="45" r="2.2" fill="#1f1108" />
      {/* Nose & determined grin */}
      <ellipse cx="45" cy="50" rx="4" ry="2.6" fill="#1f1108" />
      <rect x="37" y="55" width="16" height="5" rx="2" fill="#ffffff" stroke="#1f1108" strokeWidth="1.3" />
      <line x1="42" y1="55" x2="42" y2="60" stroke="#1f1108" strokeWidth="1" />
      <line x1="48" y1="55" x2="48" y2="60" stroke="#1f1108" strokeWidth="1" />
    </svg>
  </button>
);

export const BottomNavIcon: React.FC<{
  kind: 'home' | 'dungeon' | 'shop' | 'arena' | 'package' | 'event';
}> = ({ kind }) => {
  switch (kind) {
    case 'home':
      return (
        <svg viewBox="0 0 64 56" className="w-11 h-10 drop-shadow-[0_2px_2px_rgba(0,0,0,0.6)]" aria-hidden="true">
          {/* Hokage Mansion tiered crimson-gold tower */}
          <path d="M12,48 L52,48 L48,36 L16,36 Z" fill="#facc15" stroke="#3b1d06" strokeWidth="2.2" />
          <path d="M18,36 L46,36 L44,24 L20,24 Z" fill="#ef4444" stroke="#3b1d06" strokeWidth="2.2" />
          <path d="M22,24 L42,24 L38,14 L26,14 Z" fill="#facc15" stroke="#3b1d06" strokeWidth="2.2" />
          <path d="M24,14 L40,14 L32,6 Z" fill="#dc2626" stroke="#3b1d06" strokeWidth="2.2" />
          {/* Doorway & roof dome */}
          <rect x="27" y="39" width="10" height="9" rx="1" fill="#3b1d06" />
          <rect x="28" y="27" width="8" height="6" rx="1" fill="#fef3c7" />
          <circle cx="32" cy="18" r="3" fill="#ffffff" stroke="#3b1d06" strokeWidth="1.4" />
        </svg>
      );
    case 'dungeon':
      return (
        <svg viewBox="0 0 64 56" className="w-11 h-10 drop-shadow-[0_2px_2px_rgba(0,0,0,0.6)]" aria-hidden="true">
          {/* Rolled green & parchment ninja scroll with orange cord */}
          <g transform="rotate(-22 32 28)">
            <rect x="14" y="14" width="36" height="28" rx="4" fill="#f3ebd3" stroke="#2c1c0b" strokeWidth="2.2" />
            <rect x="12" y="12" width="10" height="32" rx="4" fill="#2f855a" stroke="#183825" strokeWidth="2.2" />
            <rect x="42" y="12" width="10" height="32" rx="4" fill="#2f855a" stroke="#183825" strokeWidth="2.2" />
            <path d="M22,28 L42,28" stroke="#ea580c" strokeWidth="4" />
            <circle cx="32" cy="28" r="4" fill="#f97316" stroke="#7c2d12" strokeWidth="1.6" />
            <path d="M32,32 L28,44 M32,32 L37,43" stroke="#ea580c" strokeWidth="2.6" strokeLinecap="round" />
          </g>
        </svg>
      );
    case 'shop':
      return (
        <svg viewBox="0 0 64 56" className="w-11 h-10 drop-shadow-[0_2px_2px_rgba(0,0,0,0.6)]" aria-hidden="true">
          {/* Banknotes behind */}
          <rect x="12" y="10" width="22" height="26" rx="2" transform="rotate(-14 23 23)" fill="#d6d3c4" stroke="#363225" strokeWidth="2" />
          {/* Gama-chan green frog coin purse */}
          <ellipse cx="36" cy="34" rx="16" ry="14" fill="#4d9c53" stroke="#1a3b1c" strokeWidth="2.2" />
          <ellipse cx="36" cy="38" rx="11" ry="8" fill="#bfe6b3" />
          <circle cx="29" cy="24" r="5" fill="#4d9c53" stroke="#1a3b1c" strokeWidth="2" />
          <circle cx="43" cy="24" r="5" fill="#4d9c53" stroke="#1a3b1c" strokeWidth="2" />
          <circle cx="29" cy="24" r="2.2" fill="#182419" />
          <circle cx="43" cy="24" r="2.2" fill="#182419" />
          {/* Gold coins stack */}
          <ellipse cx="18" cy="44" rx="7" ry="4" fill="#facc15" stroke="#713f12" strokeWidth="1.8" />
          <ellipse cx="18" cy="39" rx="7" ry="4" fill="#fde047" stroke="#713f12" strokeWidth="1.8" />
        </svg>
      );
    case 'arena':
      return (
        <svg viewBox="0 0 64 56" className="w-11 h-10 drop-shadow-[0_2px_2px_rgba(0,0,0,0.6)]" aria-hidden="true">
          {/* Giant dark-green shuriken behind */}
          <path
            d="M44,12 L48,25 L60,30 L48,35 L44,48 L40,35 L28,30 L40,25 Z"
            fill="#47594f"
            stroke="#1a241f"
            strokeWidth="2"
          />
          <circle cx="44" cy="30" r="4" fill="#d4b97e" stroke="#1a241f" strokeWidth="1.5" />
          {/* White Akamaru ninja pup */}
          <ellipse cx="26" cy="36" rx="12" ry="11" fill="#f8fafc" stroke="#27272a" strokeWidth="2.2" />
          <circle cx="26" cy="21" r="10" fill="#f8fafc" stroke="#27272a" strokeWidth="2.2" />
          <path d="M16,20 Q12,28 17,31 Z M36,20 Q40,28 35,31 Z" fill="#92400e" stroke="#27272a" strokeWidth="1.6" />
          <circle cx="23" cy="21" r="1.5" fill="#18181b" />
          <circle cx="29" cy="21" r="1.5" fill="#18181b" />
          <circle cx="26" cy="24" r="1.8" fill="#18181b" />
        </svg>
      );
    case 'package':
      return (
        <svg viewBox="0 0 64 56" className="w-11 h-10 drop-shadow-[0_2px_2px_rgba(0,0,0,0.6)]" aria-hidden="true">
          {/* Shinobi tan rucksack */}
          <rect x="14" y="14" width="28" height="32" rx="6" fill="#a67c52" stroke="#362211" strokeWidth="2.2" />
          <path d="M14,24 Q28,29 42,24 L42,16 Q28,12 14,16 Z" fill="#c29568" stroke="#362211" strokeWidth="2" />
          <rect x="20" y="29" width="16" height="12" rx="2" fill="#8c6239" stroke="#362211" strokeWidth="1.6" />
          <line x1="21" y1="16" x2="21" y2="28" stroke="#4a2e16" strokeWidth="2.5" />
          <line x1="35" y1="16" x2="35" y2="28" stroke="#4a2e16" strokeWidth="2.5" />
          {/* Bandage / ninja scroll pouch beside */}
          <ellipse cx="46" cy="34" rx="9" ry="11" fill="#f5f0e1" stroke="#362211" strokeWidth="2" />
          <path d="M38,32 Q46,36 54,32" stroke="#a8a29e" strokeWidth="1.6" fill="none" />
        </svg>
      );
    case 'event':
    default:
      return (
        <svg viewBox="0 0 64 56" className="w-11 h-10 drop-shadow-[0_2px_2px_rgba(0,0,0,0.6)]" aria-hidden="true">
          {/* Red festival lantern */}
          <rect x="14" y="12" width="18" height="28" rx="8" fill="#dc2626" stroke="#450a0a" strokeWidth="2" />
          <rect x="17" y="17" width="12" height="18" rx="4" fill="#fef3c7" />
          <rect x="18" y="9" width="10" height="4" fill="#292524" />
          <rect x="18" y="39" width="10" height="4" fill="#292524" />
          {/* Pink lucky festival doll / Daruma */}
          <ellipse cx="42" cy="34" rx="13" ry="14" fill="#fca5a5" stroke="#5c1616" strokeWidth="2.2" />
          <ellipse cx="42" cy="32" rx="9" ry="7" fill="#fff1f2" />
          <circle cx="39" cy="31" r="1.4" fill="#18181b" />
          <circle cx="45" cy="31" r="1.4" fill="#18181b" />
          <path d="M40,35 Q42,37 44,35" stroke="#991b1b" strokeWidth="1.4" fill="none" />
        </svg>
      );
  }
};

export const BeastArt: React.FC<{ artKey: SummonBeast['artKey']; className?: string }> = ({
  artKey,
  className = 'w-20 h-20',
}) => {
  switch (artKey) {
    case 'kurama':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="kuramaGlow" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#ff6b2b" />
              <stop offset="65%" stopColor="#b91c1c" />
              <stop offset="100%" stopColor="#2b0606" />
            </radialGradient>
          </defs>
          <rect width="120" height="120" rx="12" fill="url(#kuramaGlow)" />
          {/* Nine flaming tails silhouette */}
          <path d="M18,95 Q8,55 24,25 M32,95 Q22,50 42,20 M102,95 Q112,55 96,25 M88,95 Q98,50 78,20" stroke="#fb923c" strokeWidth="7" strokeLinecap="round" fill="none" opacity="0.7" />
          {/* Fox ears */}
          <polygon points="34,58 26,18 52,44" fill="#ea580c" stroke="#431407" strokeWidth="2.5" />
          <polygon points="86,58 94,18 68,44" fill="#ea580c" stroke="#431407" strokeWidth="2.5" />
          {/* Fox head */}
          <path d="M28,62 Q60,34 92,62 L76,96 L60,104 L44,96 Z" fill="#f97316" stroke="#431407" strokeWidth="2.5" />
          {/* Fierce crimson slit eyes */}
          <polygon points="39,62 54,67 44,72" fill="#dc2626" stroke="#1c0404" strokeWidth="1.5" />
          <polygon points="81,62 66,67 76,72" fill="#dc2626" stroke="#1c0404" strokeWidth="1.5" />
          <line x1="46" y1="64" x2="46" y2="71" stroke="#000" strokeWidth="1.6" />
          <line x1="74" y1="64" x2="74" y2="71" stroke="#000" strokeWidth="1.6" />
          {/* Snout & fangs */}
          <path d="M46,84 L60,80 L74,84 L68,94 L52,94 Z" fill="#2b0909" />
          <polygon points="51,84 54,91 57,84" fill="#ffffff" />
          <polygon points="63,84 66,91 69,84" fill="#ffffff" />
        </svg>
      );
    case 'gamabunta':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <rect width="120" height="120" rx="12" fill="#7c2d12" />
          <ellipse cx="60" cy="70" rx="42" ry="32" fill="#dc2626" stroke="#3b0707" strokeWidth="2.5" />
          <ellipse cx="60" cy="78" rx="30" ry="18" fill="#fef3c7" />
          <circle cx="42" cy="46" r="12" fill="#dc2626" stroke="#3b0707" strokeWidth="2.2" />
          <circle cx="78" cy="46" r="12" fill="#dc2626" stroke="#3b0707" strokeWidth="2.2" />
          <circle cx="42" cy="46" r="6" fill="#facc15" />
          <rect x="37" y="44.5" width="10" height="3" fill="#1c1917" />
          <circle cx="78" cy="46" r="6" fill="#facc15" />
          <rect x="73" y="44.5" width="10" height="3" fill="#1c1917" />
          {/* Pipe */}
          <path d="M68,72 L106,60" stroke="#78350f" strokeWidth="5" strokeLinecap="round" />
          <circle cx="106" cy="54" r="6" fill="#e2e8f0" opacity="0.7" />
        </svg>
      );
    case 'manda':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <rect width="120" height="120" rx="12" fill="#2e1065" />
          <path d="M22,102 C18,65 44,44 60,34 C82,22 102,42 92,70 C84,92 50,94 64,108" stroke="#7e22ce" strokeWidth="20" fill="none" strokeLinecap="round" />
          <ellipse cx="62" cy="48" rx="22" ry="16" fill="#9333ea" stroke="#1e0538" strokeWidth="2.2" />
          <polygon points="50,45 58,48 52,52" fill="#bef264" />
          <polygon points="74,45 66,48 72,52" fill="#bef264" />
          <path d="M62,64 L62,78 M62,74 L56,80 M62,74 L68,80" stroke="#f43f5e" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'katsuyu':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <rect width="120" height="120" rx="12" fill="#0f766e" />
          <path d="M24,94 Q28,44 60,40 Q92,44 96,94 Z" fill="#f8fafc" stroke="#1e3a8a" strokeWidth="2.5" />
          <path d="M36,92 Q42,56 60,52 Q78,56 84,92" fill="none" stroke="#3b82f6" strokeWidth="8" opacity="0.75" />
          <line x1="48" y1="42" x2="38" y2="20" stroke="#f8fafc" strokeWidth="5" strokeLinecap="round" />
          <line x1="72" y1="42" x2="82" y2="20" stroke="#f8fafc" strokeWidth="5" strokeLinecap="round" />
          <circle cx="38" cy="20" r="4" fill="#60a5fa" />
          <circle cx="82" cy="20" r="4" fill="#60a5fa" />
        </svg>
      );
    case 'enma':
    default:
      return (
        <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
          <rect width="120" height="120" rx="12" fill="#422006" />
          <line x1="16" y1="100" x2="104" y2="20" stroke="#facc15" strokeWidth="9" strokeLinecap="round" />
          <circle cx="60" cy="60" r="28" fill="#f1f5f9" stroke="#1e293b" strokeWidth="2.5" />
          <ellipse cx="60" cy="62" rx="18" ry="15" fill="#fdba74" />
          <rect x="42" y="38" width="36" height="9" rx="2" fill="#94a3b8" stroke="#1e293b" strokeWidth="1.5" />
          <circle cx="52" cy="59" r="2.8" fill="#1e293b" />
          <circle cx="68" cy="59" r="2.8" fill="#1e293b" />
        </svg>
      );
  }
};

/* Pentagon Growth Radar matching the sumi-e ink-brush pentagon chart in the Ninja screen */
export const GrowthRadarChart: React.FC<{
  nin: number;
  tai: number;
  vit: number;
  int: number;
  gen: number;
}> = ({ nin, tai, vit, int, gen }) => {
  const cx = 80;
  const cy = 76;
  const maxR = 52;
  const maxStat = 460;

  // 5 vertices clockwise starting top: Nin (0°), Tai (72°), Vit (144°), Int (216°), Gen (288°)
  const angles = [-90, -18, 54, 126, 198].map((deg) => (deg * Math.PI) / 180);
  const values = [nin, tai, vit, int, gen];

  const getPt = (idx: number, radius: number) => {
    const a = angles[idx];
    return `${(cx + radius * Math.cos(a)).toFixed(1)},${(cy + radius * Math.sin(a)).toFixed(1)}`;
  };

  const ringPolygons = [1, 0.72, 0.44].map((scale) =>
    [0, 1, 2, 3, 4].map((i) => getPt(i, maxR * scale)).join(' ')
  );

  const statPolygon = values
    .map((val, i) => {
      const ratio = Math.min(1, Math.max(0.24, val / maxStat));
      return getPt(i, maxR * ratio);
    })
    .join(' ');

  return (
    <svg viewBox="0 0 160 152" className="w-[144px] h-[136px] overflow-visible select-none" aria-hidden="true">
      {/* Sumi-e black ink brush splattered ring behind the pentagon */}
      <path
        d="M80,14 C106,12 126,26 138,48 C148,66 144,94 130,114 C114,136 86,142 60,136 C36,130 18,112 16,84 C14,56 28,28 54,18 C64,14 72,14 80,14 Z"
        fill="#050302"
        opacity="0.92"
      />
      {/* Brush ink spikes around perimeter */}
      <g fill="#050302" opacity="0.88">
        <polygon points="80,4 85,18 75,18" />
        <polygon points="146,42 134,54 130,43" />
        <polygon points="140,120 124,112 131,103" />
        <polygon points="78,148 73,134 86,134" />
        <polygon points="14,96 28,88 26,100" />
        <polygon points="22,36 36,44 30,52" />
      </g>
      {/* Concentric pentagon spiderweb rings */}
      {ringPolygons.map((pts, idx) => (
        <polygon
          key={idx}
          points={pts}
          fill={idx === 0 ? 'rgba(30,22,18,0.55)' : 'none'}
          stroke="rgba(226,232,240,0.45)"
          strokeWidth={idx === 0 ? '1.3' : '0.9'}
        />
      ))}
      {/* Axis spokes */}
      {[0, 1, 2, 3, 4].map((i) => {
        const a = angles[i];
        return (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={cx + maxR * Math.cos(a)}
            y2={cy + maxR * Math.sin(a)}
            stroke="rgba(226,232,240,0.42)"
            strokeWidth="0.9"
          />
        );
      })}
      {/* Filled luminous stat pentagon */}
      <polygon
        points={statPolygon}
        fill="rgba(255,255,255,0.82)"
        stroke="#fef3c7"
        strokeWidth="1.5"
      />
    </svg>
  );
};

/* Dark Bulldog/Pug Companion Icon below Radar */
export const DarkHoundIcon: React.FC = () => (
  <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
    <rect width="48" height="48" fill="#1e2a45" />
    <ellipse cx="24" cy="24" rx="16" ry="15" fill="#2c2b30" stroke="#0f0f12" strokeWidth="2" />
    <path d="M10,16 Q7,24 12,26 Z M38,16 Q41,24 36,26 Z" fill="#17161a" />
    <circle cx="18" cy="20" r="2.8" fill="#ffffff" />
    <circle cx="18.5" cy="20" r="1.4" fill="#111" />
    <circle cx="30" cy="20" r="2.8" fill="#ffffff" />
    <circle cx="29.5" cy="20" r="1.4" fill="#111" />
    <ellipse cx="24" cy="29" rx="9" ry="7" fill="#1b1a1f" />
    <ellipse cx="24" cy="26" rx="3.2" ry="2" fill="#09090b" />
    {/* Spiked collar */}
    <path d="M12,38 Q24,42 36,38" stroke="#475569" strokeWidth="5" fill="none" />
    <polygon points="18,37 20,41 16,41" fill="#e2e8f0" />
    <polygon points="24,38 26,42 22,42" fill="#e2e8f0" />
    <polygon points="30,37 32,41 28,41" fill="#e2e8f0" />
  </svg>
);

/* Circular Costume T-shirt Button Icon */
export const CostumeShirtIcon: React.FC<{ active?: boolean }> = ({ active = false }) => (
  <svg viewBox="0 0 36 36" className="w-6 h-6" aria-hidden="true">
    <defs>
      <linearGradient id="shirtGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor={active ? '#fef08a' : '#fffbeb'} />
        <stop offset="100%" stopColor={active ? '#f59e0b' : '#facc15'} />
      </linearGradient>
    </defs>
    <path
      d="M12,7 L6,11 L9,17 L12,15 L12,29 L24,29 L24,15 L27,17 L30,11 L24,7 Q18,11 12,7 Z"
      fill="url(#shirtGrad)"
      stroke="#3d2407"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
  </svg>
);

/* Vertical Wooden Scroll Cap on Left of Bottom Ninja Selector */
export const ScrollRollerCap: React.FC = () => (
  <svg viewBox="0 0 26 96" className="w-[24px] h-[86px] shrink-0 drop-shadow-[2px_3px_4px_rgba(0,0,0,0.85)]" aria-hidden="true">
    {/* Top wooden knob */}
    <rect x="8" y="2" width="10" height="7" rx="2" fill="#d4a76a" stroke="#361f0a" strokeWidth="1.5" />
    <rect x="4" y="8" width="18" height="6" rx="2" fill="#2d1909" stroke="#c69b53" strokeWidth="1.2" />
    {/* Parchment cylinder */}
    <rect x="6" y="14" width="14" height="68" fill="#d9c49e" stroke="#45280d" strokeWidth="1.5" />
    <rect x="9" y="14" width="4" height="68" fill="#efe2c8" opacity="0.7" />
    {/* Center red cord tie */}
    <rect x="5" y="44" width="16" height="6" rx="1.5" fill="#991b1b" stroke="#2c0808" strokeWidth="1.2" />
    {/* Bottom wooden knob */}
    <rect x="4" y="82" width="18" height="6" rx="2" fill="#2d1909" stroke="#c69b53" strokeWidth="1.2" />
    <rect x="8" y="87" width="10" height="7" rx="2" fill="#d4a76a" stroke="#361f0a" strokeWidth="1.5" />
  </svg>
);

/* Crimson Akatsuki-style Cloud Ornament flanking the Dungeon Chapter Header */
export const CrimsonCloudWing: React.FC<{ flip?: boolean }> = ({ flip = false }) => (
  <svg
    viewBox="0 0 88 46"
    className={`w-[74px] h-[38px] shrink-0 drop-shadow-[0_3px_4px_rgba(0,0,0,0.8)] ${flip ? '-scale-x-100' : ''}`}
    aria-hidden="true"
  >
    {/* Cream outer cloud rim */}
    <path
      d="M84,12 C72,4 54,6 44,14 C36,6 18,8 12,18 C4,20 2,30 12,35 C22,40 36,38 44,32 C54,42 74,40 84,30 Z"
      fill="#ebdcb9"
      stroke="#2b1407"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    {/* Crimson inner cloud body */}
    <path
      d="M80,15 C70,9 56,11 46,18 C38,11 22,12 16,20 C9,22 8,29 16,32 C24,36 36,34 45,28 C55,36 72,35 80,27 Z"
      fill="#b91c1c"
      stroke="#450a0a"
      strokeWidth="1.4"
    />
    {/* Traditional cloud swirl line */}
    <path
      d="M28,23 C28,19 34,19 34,23 C34,26 30,27 28,25 M58,20 C62,18 68,21 66,25 C64,28 58,27 58,24"
      fill="none"
      stroke="#fca5a5"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);

/* Mini Boss / Jonin Portraits for Dungeon Stage Scroll Rows */
export const DungeonEnemyPortrait: React.FC<{
  enemyKey:
    | 'iruka'
    | 'mizuki'
    | 'naruto'
    | 'kakashi'
    | 'zabuza'
    | 'gaara'
    | 'orochimaru'
    | 'itachi'
    | 'kurama'
    | 'boss-gamabunta';
}> = ({ enemyKey }) => {
  switch (enemyKey) {
    case 'boss-gamabunta':
      return (
        <img
          src="/assets/aistudio/image_36b9c762.png"
          alt="Gamabunta"
          className="w-full h-full object-cover object-top"
        />
      );

    case 'mizuki':
      return (
        <img
          src="/assets/aistudio/image_7ebee0d8.png"
          alt="Mizuki"
          className="w-full h-full object-cover"
        />
      );

    case 'naruto':
      return (
        <img
          src="/assets/aistudio/image_3b3e75b9.png"
          alt="Naruto"
          className="w-full h-full object-cover"
        />
      );

    case 'iruka':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="irukaSky" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#93c5fd" />
              <stop offset="100%" stopColor="#3b82f6" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" fill="url(#irukaSky)" />
          {/* Green Chunin vest */}
          <path d="M12,64 L18,44 Q32,40 46,44 L52,64 Z" fill="#3f6212" stroke="#1a2e05" strokeWidth="1.6" />
          <rect x="24" y="44" width="16" height="20" fill="#1e293b" />
          {/* Ponytail & brown spiky hair */}
          <path d="M18,22 L24,6 L32,12 L42,6 L46,22 Z" fill="#5c3a21" />
          {/* Face */}
          <path d="M20,22 C20,16 44,16 44,22 L43,36 C41,42 36,45 32,45 C28,45 23,42 21,36 Z" fill="#f7cfb4" stroke="#5c281b" strokeWidth="1" />
          {/* Iconic nose bridge scar */}
          <path d="M25,31 L39,31" stroke="#b45309" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="27" cy="27" r="1.8" fill="#1c1917" />
          <circle cx="37" cy="27" r="1.8" fill="#1c1917" />
          <path d="M29,38 Q32,40 35,38" stroke="#7c2d12" strokeWidth="1.4" fill="none" />
          {/* Forehead headband */}
          <rect x="18" y="16" width="28" height="7" rx="1.5" fill="#1e293b" />
          <rect x="25" y="17" width="14" height="5" rx="1" fill="#cbd5e1" />
        </svg>
      );

    case 'kakashi':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <rect width="64" height="64" fill="#cbd5e1" />
          <path d="M10,64 L16,44 Q32,40 48,44 L54,64 Z" fill="#365314" stroke="#1a2e05" strokeWidth="1.6" />
          {/* Face + mask */}
          <path d="M20,22 C20,16 44,16 44,22 L43,36 C41,42 36,45 32,45 C28,45 23,42 21,36 Z" fill="#f5d0b5" />
          <path d="M21,30 Q32,33 43,30 L42,40 Q32,46 22,40 Z" fill="#1e293b" />
          {/* Right visible calm eye */}
          <ellipse cx="37" cy="27" rx="2.4" ry="1.6" fill="#18181b" />
          {/* Tilted headband covering left Sharingan */}
          <path d="M18,17 L46,22 L45,28 L17,23 Z" fill="#1e293b" />
          <rect x="24" y="18" width="15" height="5" transform="rotate(9 31 20)" fill="#cbd5e1" />
          {/* Swept spiky silver-white hair */}
          <path d="M16,24 L18,10 L28,4 L36,10 L46,4 L50,18 L44,22 L32,16 L22,22 Z" fill="#f1f5f9" stroke="#64748b" strokeWidth="1.2" />
        </svg>
      );

    case 'zabuza':
      return (
        <img
          src="/assets/aistudio/image_1d439d84.png"
          alt="Zabuza"
          className="w-full h-full object-cover"
        />
      );

    case 'gaara':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <rect width="64" height="64" fill="#78350f" />
          <path d="M18,22 L22,10 L32,14 L42,10 L46,22 Z" fill="#991b1b" />
          <path d="M20,20 C20,14 44,14 44,20 L42,42 C38,47 26,47 22,42 Z" fill="#f5d5be" />
          <text x="23" y="23" fontSize="8" fontWeight="bold" fill="#991b1b">愛</text>
          <circle cx="27" cy="30" r="3.4" fill="#1c1917" />
          <circle cx="27" cy="30" r="1.4" fill="#2dd4bf" />
          <circle cx="37" cy="30" r="3.4" fill="#1c1917" />
          <circle cx="37" cy="30" r="1.4" fill="#2dd4bf" />
          <path d="M14,64 L22,44 L42,44 L50,64 Z" fill="#7f1d1d" />
        </svg>
      );

    case 'orochimaru':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <rect width="64" height="64" fill="#312e81" />
          <path d="M14,64 L20,16 Q32,8 44,16 L50,64 Z" fill="#18181b" />
          <path d="M22,20 C22,14 42,14 42,20 L40,40 C36,46 28,46 24,40 Z" fill="#f1f5f9" />
          <circle cx="27" cy="27" r="2.2" fill="#eab308" />
          <circle cx="37" cy="27" r="2.2" fill="#eab308" />
        </svg>
      );

    case 'itachi':
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <rect width="64" height="64" fill="#7f1d1d" />
          <path d="M14,64 L20,20 Q32,10 44,20 L50,64 Z" fill="#18181b" />
          <path d="M22,20 C22,14 42,14 42,20 L40,40 C36,46 28,46 24,40 Z" fill="#f5ccb2" />
          <circle cx="27" cy="28" r="2.2" fill="#dc2626" />
          <circle cx="37" cy="28" r="2.2" fill="#dc2626" />
          <rect x="20" y="16" width="24" height="6" fill="#1e293b" />
        </svg>
      );

    case 'kurama':
    default:
      return (
        <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
          <rect width="64" height="64" fill="#7c2d12" />
          <polygon points="18,28 12,8 28,22" fill="#ea580c" />
          <polygon points="46,28 52,8 36,22" fill="#ea580c" />
          <path d="M16,30 Q32,18 48,30 L40,52 L32,56 L24,52 Z" fill="#f97316" />
          <polygon points="22,32 30,35 24,38" fill="#dc2626" />
          <polygon points="42,32 34,35 40,38" fill="#dc2626" />
        </svg>
      );
  }
};

/* Shuriken-backed Swp / Atk Circular Button matching the exact Dungeon scroll buttons */
export const ShurikenActionButton: React.FC<{
  label: string;
  onClick: () => void;
  disabled?: boolean;
  title?: string;
}> = ({ label, onClick, disabled = false, title }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    title={title}
    className="group relative w-[52px] h-[52px] shrink-0 flex items-center justify-center focus-visible:outline-2 focus-visible:outline-amber-300 transition-transform duration-150 hover:scale-105 active:scale-95 disabled:opacity-45 disabled:cursor-not-allowed"
  >
    <svg viewBox="0 0 64 64" className="absolute inset-0 w-full h-full drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]" aria-hidden="true">
      {/* 4 diagonal metallic shuriken blades */}
      <polygon points="6,6 28,16 16,28" fill="#94a3b8" stroke="#1e293b" strokeWidth="2" />
      <polygon points="58,6 48,28 36,16" fill="#94a3b8" stroke="#1e293b" strokeWidth="2" />
      <polygon points="58,58 36,48 48,36" fill="#94a3b8" stroke="#1e293b" strokeWidth="2" />
      <polygon points="6,58 16,36 28,48" fill="#94a3b8" stroke="#1e293b" strokeWidth="2" />
      {/* Inner dark medallion with gold bevel rim */}
      <circle cx="32" cy="32" r="19" fill="#171412" stroke="#d4a84f" strokeWidth="2.8" />
      <circle cx="32" cy="32" r="15.5" fill="none" stroke="#6b5122" strokeWidth="1" />
    </svg>
    <span className="relative z-10 font-condensed text-[15px] font-extrabold text-[#f5d068] tracking-wide text-stroke-dark group-hover:text-[#fef08a]">
      {label}
    </span>
  </button>
);

export * from './GearIcons';
export * from './SkillIcons';
export * from './ProgressionIcons';
export * from './EventIcons';
