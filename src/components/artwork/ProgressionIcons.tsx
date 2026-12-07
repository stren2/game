import React from 'react';
import { MINE_SHOP_ITEMS } from '../../data/mineData';
import { CHAKRA_STONES } from '../../data/skillsData';
import {
  BloodlineId,
  CursedSealTier,
  CursedSealTypeId,
} from '../../types/game';

export const ChakraStoneIcon: React.FC<{ tier: number; className?: string }> = ({
  tier,
  className = 'w-8 h-8',
}) => {
  const safeTier = Math.max(1, Math.min(10, Math.floor(tier || 1)));
  const stone = CHAKRA_STONES[safeTier - 1] ?? CHAKRA_STONES[0];
  const { light, main, dark, rim } = stone.colors;
  const gradId = `chakraStoneGrad-${safeTier}`;
  const facetId = `chakraStoneFacet-${safeTier}`;

  return (
    <svg viewBox="0 0 64 64" className={`${className} shrink-0`} aria-hidden="true">
      <defs>
        <radialGradient id={gradId} cx="36%" cy="30%" r="72%">
          <stop offset="0%" stopColor={light} />
          <stop offset="52%" stopColor={main} />
          <stop offset="100%" stopColor={dark} />
        </radialGradient>
        <linearGradient id={facetId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="55%" stopColor={rim} stopOpacity="0.35" />
          <stop offset="100%" stopColor={dark} stopOpacity="0.65" />
        </linearGradient>
      </defs>
      {/* Subtle outer chakra aura ring */}
      <circle cx="32" cy="32" r="27" fill={main} opacity="0.16" />
      <circle cx="32" cy="32" r="22" fill="none" stroke={rim} strokeWidth="1.4" strokeDasharray="4 3" opacity="0.7" />

      {/* Hexagonal Crystal Chakra Stone */}
      <polygon
        points="32,6 52,18 52,46 32,58 12,46 12,18"
        fill={`url(#${gradId})`}
        stroke={dark}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Top-left bright facet */}
      <polygon points="32,6 12,18 23,26 32,20" fill="#ffffff" opacity="0.45" />
      {/* Top-right facet */}
      <polygon points="32,6 52,18 41,26 32,20" fill={`url(#${facetId})`} opacity="0.7" />
      {/* Inner core hexagon */}
      <polygon
        points="32,19 42,25 42,39 32,45 22,39 22,25"
        fill={light}
        stroke={rim}
        strokeWidth="1.5"
        opacity="0.82"
      />
      {/* Shinobi chakra swirl spark */}
      <path
        d="M32,25 C36,25 38,29 36,33 C34,37 29,37 28,33 C27,30 30,28 32,30"
        fill="none"
        stroke={dark}
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Specular gleam */}
      <circle cx="23" cy="18" r="2.2" fill="#ffffff" opacity="0.9" />
      {/* Prismatic gold crown accents on Tier 10 */}
      {safeTier === 10 && (
        <g fill="#fde047" stroke="#0f172a" strokeWidth="0.9">
          <polygon points="32,2 34,8 30,8" />
          <polygon points="56,32 50,34 50,30" />
          <polygon points="8,32 14,34 14,30" />
          <polygon points="32,62 34,56 30,56" />
        </g>
      )}
    </svg>
  );
};

export const ShukakuEssenceIcon: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <svg viewBox="0 0 64 64" className={`${className} shrink-0`} aria-hidden="true">
    <defs>
      <radialGradient id="shukakuEssenceBg" cx="50%" cy="50%" r="60%">
        <stop offset="0%" stopColor="#fde047" />
        <stop offset="48%" stopColor="#d97706" />
        <stop offset="100%" stopColor="#291505" />
      </radialGradient>
      <radialGradient id="shukakuCoreGrad" cx="38%" cy="34%" r="68%">
        <stop offset="0%" stopColor="#fef9c3" />
        <stop offset="45%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#78350f" />
      </radialGradient>
    </defs>
    <rect width="64" height="64" rx="6" fill="url(#shukakuEssenceBg)" />
    {/* Outer cursed chakra aura */}
    <circle cx="32" cy="32" r="24" fill="none" stroke="#fde68a" strokeWidth="1.4" strokeDasharray="5 3" opacity="0.75" />
    <path
      d="M12,48 C8,34 14,18 28,12 C34,9 42,10 48,15 C54,22 56,36 50,46 C44,54 22,56 12,48 Z"
      fill="#7c2d12"
      opacity="0.45"
    />
    {/* Shukaku Essence spirit orb */}
    <circle cx="32" cy="32" r="18" fill="url(#shukakuCoreGrad)" stroke="#291505" strokeWidth="2.4" />
    {/* Shukaku cursed-seal markings */}
    <path
      d="M19,26 C24,22 28,18 30,15 M45,26 C40,22 36,18 34,15 M17,38 C22,40 26,44 29,48 M47,38 C42,40 38,44 35,48"
      fill="none"
      stroke="#1e1b4b"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    {/* Iconic Shukaku golden slit eye */}
    <ellipse cx="32" cy="32" rx="8.5" ry="6" fill="#fef08a" stroke="#18181b" strokeWidth="1.8" />
    <polygon points="32,26.5 35.5,32 32,37.5 28.5,32" fill="#18181b" />
    <circle cx="30" cy="29.5" r="1.3" fill="#ffffff" opacity="0.85" />
    {/* Floating sand essence motes */}
    <circle cx="13" cy="18" r="2.2" fill="#fef08a" />
    <circle cx="51" cy="17" r="2" fill="#fde047" />
    <circle cx="50" cy="49" r="2.3" fill="#f59e0b" />
  </svg>
);

export const SandIcon: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <svg viewBox="0 0 64 64" className={`${className} shrink-0`} aria-hidden="true">
    <defs>
      <linearGradient id="sandBgGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#451a03" />
        <stop offset="55%" stopColor="#92400e" />
        <stop offset="100%" stopColor="#1c0d04" />
      </linearGradient>
      <linearGradient id="sandDuneGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="45%" stopColor="#e6b86a" />
        <stop offset="100%" stopColor="#a16207" />
      </linearGradient>
    </defs>
    <rect width="64" height="64" rx="6" fill="url(#sandBgGrad)" />
    {/* Swirling desert sand ring */}
    <path
      d="M12,42 C10,28 18,16 32,14 C44,12 54,20 52,32 C50,42 40,48 28,48"
      fill="none"
      stroke="#fde047"
      strokeWidth="3"
      strokeLinecap="round"
      opacity="0.72"
    />
    <path
      d="M18,48 C28,54 46,52 52,40"
      fill="none"
      stroke="#f59e0b"
      strokeWidth="2.4"
      strokeLinecap="round"
      opacity="0.85"
    />
    {/* Golden desert sand pile / crystalline grains */}
    <path
      d="M10,50 Q24,26 34,26 Q44,26 54,50 Z"
      fill="url(#sandDuneGrad)"
      stroke="#451a03"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <path d="M22,49 Q33,33 44,49" fill="#b45309" opacity="0.35" />
    {/* Rising sand swirl ribbons */}
    <path
      d="M24,30 C28,22 36,20 42,14 C38,24 34,28 30,32"
      fill="#fef08a"
      opacity="0.9"
    />
    {/* Sparkling desert sand particles */}
    <circle cx="20" cy="18" r="2" fill="#fef9c3" />
    <circle cx="48" cy="16" r="2.2" fill="#fde047" />
    <circle cx="16" cy="30" r="1.6" fill="#fde68a" />
    <circle cx="49" cy="35" r="1.8" fill="#fef08a" />
    <circle cx="33" cy="13" r="1.7" fill="#fef9c3" />
  </svg>
);

export const SealOfOrochimaruIcon: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <svg viewBox="0 0 64 64" className={`${className} shrink-0`} aria-hidden="true">
    <defs>
      <radialGradient id="orochimaruSealBg" cx="50%" cy="50%" r="65%">
        <stop offset="0%" stopColor="#9333ea" />
        <stop offset="52%" stopColor="#3b0764" />
        <stop offset="100%" stopColor="#09040e" />
      </radialGradient>
      <radialGradient id="orochimaruSealGlow" cx="50%" cy="50%" r="55%">
        <stop offset="0%" stopColor="#f3e8ff" />
        <stop offset="55%" stopColor="#c084fc" />
        <stop offset="100%" stopColor="#581c87" />
      </radialGradient>
    </defs>
    <rect width="64" height="64" rx="6" fill="url(#orochimaruSealBg)" />
    {/* Sealing ring & cursed aura */}
    <circle cx="32" cy="32" r="24" fill="none" stroke="#c084fc" strokeWidth="1.4" strokeDasharray="4 3" opacity="0.75" />
    <circle cx="32" cy="32" r="19" fill="url(#orochimaruSealGlow)" opacity="0.22" />
    {/* Curse Mark of Heaven: 3-tomoe spiral seal */}
    <circle cx="32" cy="32" r="17" fill="none" stroke="#1e1b4b" strokeWidth="2.4" />
    <circle cx="32" cy="32" r="17" fill="none" stroke="#e9d5ff" strokeWidth="1.2" opacity="0.7" />
    <circle cx="32" cy="32" r="4.8" fill="#09090b" stroke="#e9d5ff" strokeWidth="1.2" />
    {/* Top, Bottom-Left, Bottom-Right curse mark comma tomoe */}
    <path
      d="M32,14 C37,14 40,18 37,22 C35,24 31,24 30,21 C29,24 27,20 28,17 C29,15 30.5,14 32,14 Z"
      fill="#09090b"
      stroke="#f3e8ff"
      strokeWidth="1.1"
    />
    <path
      d="M16.5,41 C14,36.5 16.5,31.5 21,32.5 C23.8,33.2 25.2,36.5 23,38.5 C25.5,37.8 23.2,42 20,42.5 C18.2,42.8 17.2,42 16.5,41 Z"
      fill="#09090b"
      stroke="#f3e8ff"
      strokeWidth="1.1"
    />
    <path
      d="M47.5,41 C50,36.5 47.5,31.5 43,32.5 C40.2,33.2 38.8,36.5 41,38.5 C38.5,37.8 40.8,42 44,42.5 C45.8,42.8 46.8,42 47.5,41 Z"
      fill="#09090b"
      stroke="#f3e8ff"
      strokeWidth="1.1"
    />
    {/* Spreading dark curse-seal flames */}
    <path
      d="M12,18 C16,20 19,23 20,26 M52,18 C48,20 45,23 44,26 M12,48 C17,47 20,45 22,42 M52,48 C47,47 44,45 42,42"
      fill="none"
      stroke="#d8b4fe"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
  </svg>
);

export const SealStatusIcon: React.FC<{ className?: string }> = ({
  className = 'w-full h-full object-cover',
}) => (
  <img
    src="/assets/aistudio/image_ec553928.png"
    alt="Seal"
    className={className}
    draggable={false}
  />
);

export const ReflectStatusIcon: React.FC<{ className?: string }> = ({
  className = 'w-full h-full object-cover',
}) => (
  <img
    src="/assets/aistudio/image_6aea448e.png"
    alt="Reflect"
    className={className}
    draggable={false}
  />
);

export const PositiveCurseMarkStatusIcon: React.FC<{ className?: string }> = ({
  className = 'w-full h-full object-cover',
}) => (
  <img
    src="/assets/aistudio/image_3ad97041.png"
    alt="Positive Curse Mark"
    className={className}
    draggable={false}
  />
);

export const NegativeCurseMarkStatusIcon: React.FC<{ className?: string }> = ({
  className = 'w-full h-full object-cover',
}) => (
  <img
    src="/assets/aistudio/image_f11564c9.png"
    alt="Negative Curse Mark"
    className={className}
    draggable={false}
  />
);

export const AmaterasuFlameStatusIcon: React.FC<{ className?: string }> = ({
  className = 'w-full h-full object-cover',
}) => (
  <img
    src="/assets/aistudio/image_56b7aa90.png"
    alt="Amaterasu Flame"
    className={className}
    draggable={false}
  />
);

export const ExplosiveTagsStatusIcon: React.FC<{ className?: string }> = ({
  className = 'w-full h-full object-cover',
}) => (
  <img
    src="/assets/aistudio/image_4a7c68c6.png"
    alt="Explosive Tags"
    className={className}
    draggable={false}
  />
);

export const WoundStatusIcon: React.FC<{ className?: string }> = ({
  className = 'w-full h-full object-cover',
}) => (
  <img
    src="/assets/aistudio/image_9907baba.png"
    alt="Wound"
    className={className}
    draggable={false}
  />
);

export const PoisonStatusIcon: React.FC<{ className?: string }> = ({
  className = 'w-full h-full object-cover',
}) => (
  <img
    src="/assets/aistudio/image_07b6f24d.png"
    alt="Poison"
    className={className}
    draggable={false}
  />
);

export const ShockStatusIcon: React.FC<{ className?: string }> = ({
  className = 'w-full h-full object-cover',
}) => (
  <img
    src="/assets/aistudio/image_dbf213a2.png"
    alt="Shock"
    className={className}
    draggable={false}
  />
);

export const KamuiStatusIcon: React.FC<{ className?: string }> = ({
  className = 'w-full h-full object-cover',
}) => (
  <img
    src="/assets/aistudio/image_03db4eae.png"
    alt="Kamui"
    className={className}
    draggable={false}
  />
);

export const BloodlineIcon: React.FC<{
  id: BloodlineId;
  className?: string;
}> = ({ id, className = 'w-full h-full' }) => {
  switch (id) {
    case 'earth':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="blEarthBg" cx="50%" cy="42%" r="68%">
              <stop offset="0%" stopColor="#854d0e" />
              <stop offset="58%" stopColor="#451a03" />
              <stop offset="100%" stopColor="#1c0a02" />
            </radialGradient>
            <linearGradient id="blEarthRock" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f5c97a" />
              <stop offset="48%" stopColor="#b46927" />
              <stop offset="100%" stopColor="#5c2d0c" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#blEarthBg)" />
          {/* Subtle stone tectonic cracks */}
          <path
            d="M8,50 L20,44 M56,48 L44,43 M14,16 L22,22 M50,15 L42,21"
            stroke="#d97706"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.45"
          />
          {/* Heavy craggy Earth boulder monolith */}
          <polygon
            points="32,9 48,20 53,40 42,54 20,54 11,39 17,19"
            fill="url(#blEarthRock)"
            stroke="#291204"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Highlight top facets */}
          <polygon points="32,9 48,20 35,29 20,21" fill="#fde68a" opacity="0.42" />
          <polygon points="17,19 20,21 25,38 11,39" fill="#78350f" opacity="0.52" />
          {/* Carved shinobi Earth kanji-like ridge emblem */}
          <path
            d="M22,34 L42,34 M32,22 L32,46 M18,46 L46,46"
            fill="none"
            stroke="#291204"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <path
            d="M22,34 L42,34 M32,22 L32,46 M18,46 L46,46"
            fill="none"
            stroke="#fef3c7"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.85"
          />
        </svg>
      );

    case 'fire':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="blFireBg" cx="50%" cy="55%" r="65%">
              <stop offset="0%" stopColor="#7c2d12" />
              <stop offset="60%" stopColor="#3b0d06" />
              <stop offset="100%" stopColor="#140402" />
            </radialGradient>
            <linearGradient id="blFireOuter" x1="50%" y1="100%" x2="50%" y2="0%">
              <stop offset="0%" stopColor="#dc2626" />
              <stop offset="52%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#fde047" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#blFireBg)" />
          <circle cx="32" cy="36" r="24" fill="#ea580c" opacity="0.22" />
          {/* Outer roaring shinobi flame */}
          <path
            d="M32,8 C41,18 52,27 51,40 C50,51 42,57 32,57 C22,57 14,51 13,40 C12,30 18,22 24,16 C23,23 26,26 29,25 C28,17 30,12 32,8 Z"
            fill="url(#blFireOuter)"
            stroke="#7f1d1d"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Inner incandescent yellow core */}
          <path
            d="M32,24 C38,31 42,37 41,45 C40,51 36,54 32,54 C27,54 23,50 23,44 C23,37 28,31 32,24 Z"
            fill="#fef08a"
            stroke="#f59e0b"
            strokeWidth="1.2"
          />
          <circle cx="32" cy="45" r="4.5" fill="#ffffff" opacity="0.82" />
        </svg>
      );

    case 'wind':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="blWindBg" cx="50%" cy="40%" r="70%">
              <stop offset="0%" stopColor="#7dd3fc" />
              <stop offset="55%" stopColor="#0ea5e9" />
              <stop offset="100%" stopColor="#075985" />
            </radialGradient>
            <linearGradient id="blWindSpiral" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="55%" stopColor="#e0f2fe" />
              <stop offset="100%" stopColor="#38bdf8" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#blWindBg)" />
          {/* Swirling cyclone funnel matching reference screenshot */}
          <ellipse cx="32" cy="18" rx="22" ry="7.5" fill="url(#blWindSpiral)" stroke="#0369a1" strokeWidth="2" />
          <ellipse cx="32" cy="18" rx="13" ry="3.6" fill="#0284c7" opacity="0.55" />
          <path
            d="M14,22 C17,30 47,30 50,22 C46,35 18,35 18,30 C21,40 43,40 45,34 C41,45 23,46 24,41 C26,50 38,51 39,46 C36,55 28,57 25,54"
            fill="none"
            stroke="#ffffff"
            strokeWidth="4.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M16,27 Q32,33 48,26 M20,37 Q32,42 44,36 M24,46 Q32,50 39,46"
            fill="none"
            stroke="#0284c7"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.7"
          />
          {/* Razor wind wisps */}
          <path d="M8,36 Q13,34 15,38 M50,42 Q55,40 57,44" stroke="#e0f2fe" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'lightning-release':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="blLightBg" cx="50%" cy="45%" r="68%">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="48%" stopColor="#eab308" />
              <stop offset="100%" stopColor="#713f12" />
            </radialGradient>
            <linearGradient id="blLightBolt" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="55%" stopColor="#fef08a" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#blLightBg)" />
          {/* Radiant starburst aura */}
          <circle cx="32" cy="32" r="24" fill="#fef08a" opacity="0.35" />
          {/* Crackling sparks */}
          <path
            d="M11,16 L18,22 M53,16 L46,23 M12,48 L20,42 M52,47 L44,41"
            stroke="#ffffff"
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.8"
          />
          {/* Classic golden-white lightning bolt matching reference screenshot */}
          <polygon
            points="35,7 17,33 30,33 23,57 48,28 34,28 43,7"
            fill="url(#blLightBolt)"
            stroke="#422006"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <polygon points="34,12 22,31 32,31 28,49 43,30 33,30" fill="#ffffff" opacity="0.72" />
        </svg>
      );

    case 'sharingan':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="blSharinganBg" cx="50%" cy="50%" r="68%">
              <stop offset="0%" stopColor="#4c1d95" />
              <stop offset="58%" stopColor="#2e1065" />
              <stop offset="100%" stopColor="#0f051d" />
            </radialGradient>
            <radialGradient id="blSharinganIris" cx="42%" cy="38%" r="62%">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="65%" stopColor="#b91c1c" />
              <stop offset="100%" stopColor="#450a0a" />
            </radialGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#blSharinganBg)" />
          {/* Outer crimson Sharingan eye */}
          <circle cx="32" cy="32" r="23" fill="url(#blSharinganIris)" stroke="#09090b" strokeWidth="2.8" />
          {/* Inner tomoe track ring */}
          <circle cx="32" cy="32" r="13.5" fill="none" stroke="#110404" strokeWidth="2" />
          {/* Center pupil */}
          <circle cx="32" cy="32" r="5" fill="#09090b" />
          {/* 3 curved comma tomoe */}
          <path
            d="M32,14.5 C36,14.5 38.2,18 35.8,20.8 C34.2,22.5 31.2,22 30.8,19.8 C29.5,21.5 28,18.8 29.2,16.5 C30,15.1 31,14.5 32,14.5 Z"
            fill="#09090b"
          />
          <path
            d="M17.5,40.5 C15.6,37 17.6,33.2 21.2,34 C23.4,34.5 24.4,37.2 22.8,38.8 C24.8,38.5 23,41.6 20.4,41.8 C19,41.9 18,41.4 17.5,40.5 Z"
            fill="#09090b"
          />
          <path
            d="M46.5,40.5 C48.4,37 46.4,33.2 42.8,34 C40.6,34.5 39.6,37.2 41.2,38.8 C39.2,38.5 41,41.6 43.6,41.8 C45,41.9 46,41.4 46.5,40.5 Z"
            fill="#09090b"
          />
          {/* Glossy glint */}
          <circle cx="24" cy="22" r="2.6" fill="#fecaca" opacity="0.6" />
        </svg>
      );

    case 'byakugan':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="blByakuganBg" cx="50%" cy="50%" r="68%">
              <stop offset="0%" stopColor="#ede9fe" />
              <stop offset="55%" stopColor="#a78bfa" />
              <stop offset="100%" stopColor="#3b0764" />
            </radialGradient>
            <radialGradient id="blByakuganEye" cx="45%" cy="42%" r="60%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="65%" stopColor="#e9d5ff" />
              <stop offset="100%" stopColor="#c4b5fd" />
            </radialGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#blByakuganBg)" />
          {/* Subtle radiating chakra veins around eye */}
          <path
            d="M6,20 L15,25 L11,31 M58,20 L49,25 L53,31 M8,45 L17,40 L14,48 M56,45 L47,40 L50,48"
            fill="none"
            stroke="#5b21b6"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.7"
          />
          {/* Almond Byakugan eye shape */}
          <path
            d="M7,32 C15,17 49,17 57,32 C49,47 15,47 7,32 Z"
            fill="#ffffff"
            stroke="#312e81"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Pearlescent lavender iris */}
          <circle cx="32" cy="32" r="12.5" fill="url(#blByakuganEye)" stroke="#7c3aed" strokeWidth="1.8" />
          <circle cx="32" cy="32" r="7.5" fill="none" stroke="#a78bfa" strokeWidth="1.4" strokeDasharray="3 2" />
          <circle cx="32" cy="32" r="3.4" fill="#ddd6fe" stroke="#6d28d9" strokeWidth="1.2" />
          <circle cx="27" cy="27" r="2.2" fill="#ffffff" opacity="0.95" />
        </svg>
      );

    case 'sand':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="blSandBg" cx="50%" cy="45%" r="68%">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="55%" stopColor="#92400e" />
              <stop offset="100%" stopColor="#291203" />
            </radialGradient>
            <linearGradient id="blSandWave" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef3c7" />
              <stop offset="55%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#blSandBg)" />
          {/* Golden desert sand spiral & surging dune wave */}
          <path
            d="M10,48 C10,26 24,12 40,14 C52,16 56,28 48,37 C40,46 24,43 22,33 C20,25 30,21 37,26 C41,29 39,35 33,35"
            fill="none"
            stroke="url(#blSandWave)"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path
            d="M10,54 Q26,44 40,51 T56,48"
            fill="none"
            stroke="#fde68a"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          {/* Golden sand particles */}
          <circle cx="15" cy="18" r="2.4" fill="#fef08a" />
          <circle cx="51" cy="14" r="2.2" fill="#fde68a" />
          <circle cx="51" cy="43" r="2.4" fill="#fef3c7" />
          <circle cx="14" cy="36" r="1.8" fill="#fcd34d" />
        </svg>
      );

    case 'ice':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="blIceBg" cx="50%" cy="45%" r="68%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="52%" stopColor="#0369a1" />
              <stop offset="100%" stopColor="#082f49" />
            </radialGradient>
            <linearGradient id="blIceCrystal" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="48%" stopColor="#bae6fd" />
              <stop offset="100%" stopColor="#0ea5e9" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#blIceBg)" />
          {/* Side ice mirror shards */}
          <polygon points="10,20 22,13 24,47 12,50" fill="#7dd3fc" opacity="0.72" stroke="#e0f2fe" strokeWidth="1.4" />
          <polygon points="54,20 42,13 40,47 52,50" fill="#7dd3fc" opacity="0.72" stroke="#e0f2fe" strokeWidth="1.4" />
          {/* Central luminous ice prism crystal */}
          <polygon
            points="32,7 44,21 41,51 32,58 23,51 20,21"
            fill="url(#blIceCrystal)"
            stroke="#0c4a6e"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Crystal snowflake facets */}
          <path
            d="M32,12 L32,53 M24,25 L40,36 M40,25 L24,36"
            stroke="#ffffff"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.92"
          />
          <circle cx="32" cy="30.5" r="3" fill="#ffffff" />
        </svg>
      );

    case 'wood':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="blWoodBg" cx="50%" cy="45%" r="68%">
              <stop offset="0%" stopColor="#15803d" />
              <stop offset="56%" stopColor="#14532d" />
              <stop offset="100%" stopColor="#052e16" />
            </radialGradient>
            <linearGradient id="blWoodBranch" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#78350f" />
              <stop offset="50%" stopColor="#b45309" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#blWoodBg)" />
          {/* Coiling Hashirama Wood-Style branch spiral */}
          <path
            d="M14,54 C14,34 24,18 38,16 C48,15 53,24 47,33 C42,40 31,39 29,31 C28,25 35,23 39,27"
            fill="none"
            stroke="url(#blWoodBranch)"
            strokeWidth="6.2"
            strokeLinecap="round"
          />
          <path
            d="M14,54 C14,34 24,18 38,16 C48,15 53,24 47,33"
            fill="none"
            stroke="#fde68a"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.55"
          />
          {/* Emerald sprouting leaves */}
          <path
            d="M24,25 C14,22 10,14 14,10 C21,11 26,17 24,25 Z"
            fill="#4ade80"
            stroke="#064e3b"
            strokeWidth="1.6"
          />
          <path
            d="M44,35 C52,32 56,39 52,47 C45,46 42,41 44,35 Z"
            fill="#22c55e"
            stroke="#064e3b"
            strokeWidth="1.6"
          />
          <path
            d="M34,15 C36,8 44,6 49,10 C46,16 39,18 34,15 Z"
            fill="#86efac"
            stroke="#064e3b"
            strokeWidth="1.5"
          />
        </svg>
      );

    case 'water':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="blWaterBg" cx="50%" cy="45%" r="68%">
              <stop offset="0%" stopColor="#0284c7" />
              <stop offset="55%" stopColor="#1e3a8a" />
              <stop offset="100%" stopColor="#09142f" />
            </radialGradient>
            <linearGradient id="blWaterCrest" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e0f2fe" />
              <stop offset="50%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#blWaterBg)" />
          {/* Surging ocean wave curl */}
          <path
            d="M8,46 C12,24 24,12 40,14 C52,16 55,27 47,34 C40,40 31,36 33,28 C34,24 40,23 42,27"
            fill="none"
            stroke="url(#blWaterCrest)"
            strokeWidth="6.8"
            strokeLinecap="round"
          />
          {/* Lower rolling tide */}
          <path
            d="M8,52 Q22,42 36,50 T56,47"
            fill="none"
            stroke="#bae6fd"
            strokeWidth="3.8"
            strokeLinecap="round"
          />
          {/* Water droplets */}
          <circle cx="17" cy="17" r="2.5" fill="#e0f2fe" />
          <circle cx="52" cy="17" r="2.2" fill="#7dd3fc" />
          <circle cx="24" cy="40" r="2" fill="#ffffff" opacity="0.85" />
        </svg>
      );

    case 'curse':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="blCurseBg" cx="50%" cy="50%" r="68%">
              <stop offset="0%" stopColor="#6b21a8" />
              <stop offset="55%" stopColor="#2e1065" />
              <stop offset="100%" stopColor="#090314" />
            </radialGradient>
            <radialGradient id="blCurseAura" cx="50%" cy="50%" r="52%">
              <stop offset="0%" stopColor="#e879f9" stopOpacity="0.6" />
              <stop offset="60%" stopColor="#9333ea" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#3b0764" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#blCurseBg)" />
          {/* Violet curse aura glow & dark flame wisps */}
          <circle cx="32" cy="32" r="26" fill="url(#blCurseAura)" />
          <path
            d="M11,22 Q16,12 24,14 M53,22 Q48,12 40,14 M13,47 Q20,54 27,51 M51,47 Q44,54 37,51"
            fill="none"
            stroke="#c084fc"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.72"
          />
          {/* Subtle inner seal ring */}
          <circle cx="32" cy="32" r="19" fill="none" stroke="#a855f7" strokeWidth="1.6" opacity="0.65" />
          {/* Three Heaven Curse Mark dark tomoe/flames rotating around core */}
          <g transform="translate(32,32)">
            <g>
              <path
                d="M-3,-5 C-8,-12 -4,-22 5,-21 C11,-20 13,-14 9,-10 C6,-7 2,-9 2,-13 C-1,-11 -2,-7 1,-5 Z"
                fill="#0b0414"
                stroke="#d8b4fe"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            </g>
            <g transform="rotate(120)">
              <path
                d="M-3,-5 C-8,-12 -4,-22 5,-21 C11,-20 13,-14 9,-10 C6,-7 2,-9 2,-13 C-1,-11 -2,-7 1,-5 Z"
                fill="#0b0414"
                stroke="#d8b4fe"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            </g>
            <g transform="rotate(240)">
              <path
                d="M-3,-5 C-8,-12 -4,-22 5,-21 C11,-20 13,-14 9,-10 C6,-7 2,-9 2,-13 C-1,-11 -2,-7 1,-5 Z"
                fill="#0b0414"
                stroke="#d8b4fe"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            </g>
          </g>
          {/* Glowing curse core */}
          <circle cx="32" cy="32" r="5.2" fill="#090312" stroke="#e879f9" strokeWidth="2" />
          <circle cx="32" cy="32" r="2" fill="#f5d0fe" />
        </svg>
      );

    case 'snake':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="blSnakeBg" cx="50%" cy="46%" r="68%">
              <stop offset="0%" stopColor="#581c87" />
              <stop offset="56%" stopColor="#1e1b4b" />
              <stop offset="100%" stopColor="#041f18" />
            </radialGradient>
            <linearGradient id="blSnakeBody" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6ee7b7" />
              <stop offset="48%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#065f46" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#blSnakeBg)" />
          {/* Venomous aura glow */}
          <circle cx="32" cy="34" r="24" fill="#10b981" opacity="0.2" />
          {/* Coiled serpent body */}
          <path
            d="M15,52 C11,45 17,38 30,38 C43,38 49,33 48,26 C47,19 37,16 28,20 C21,23 19,30 26,33"
            fill="none"
            stroke="#022c22"
            strokeWidth="11.5"
            strokeLinecap="round"
          />
          <path
            d="M15,52 C11,45 17,38 30,38 C43,38 49,33 48,26 C47,19 37,16 28,20 C21,23 19,30 26,33"
            fill="none"
            stroke="url(#blSnakeBody)"
            strokeWidth="7.5"
            strokeLinecap="round"
          />
          {/* Purple scale markings along back */}
          <path
            d="M21,42 L26,40 M34,38 L39,37 M46,29 L46,24"
            fill="none"
            stroke="#a855f7"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.9"
          />
          {/* Tail taper */}
          <path
            d="M16,52 C22,55 34,54 45,50 C50,48 52,51 47,54"
            fill="none"
            stroke="#34d399"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          {/* Stylized serpent head */}
          <path
            d="M20,23 C19,14 29,9 39,13 C43,15 45,19 42,23 C37,27 26,27 20,23 Z"
            fill="url(#blSnakeBody)"
            stroke="#022c22"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Purple crown stripe on head */}
          <path d="M27,13 L35,14 L31,18 Z" fill="#9333ea" opacity="0.88" />
          {/* Golden slit eye */}
          <ellipse cx="29" cy="18.5" rx="3.4" ry="2.4" fill="#fde047" stroke="#022c22" strokeWidth="1" />
          <line x1="29" y1="16.3" x2="29" y2="20.7" stroke="#09090b" strokeWidth="1.4" />
          {/* Forked crimson tongue */}
          <path
            d="M20,22 L12,24 M12,24 L8,21 M12,24 L9,28"
            fill="none"
            stroke="#f43f5e"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'nine-tails':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="blNineTailsBg" cx="50%" cy="50%" r="68%">
              <stop offset="0%" stopColor="#c2410c" />
              <stop offset="56%" stopColor="#7f1d1d" />
              <stop offset="100%" stopColor="#1a0404" />
            </radialGradient>
            <linearGradient id="blNineTailsFlame" x1="50%" y1="100%" x2="50%" y2="0%">
              <stop offset="0%" stopColor="#dc2626" />
              <stop offset="55%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#fde047" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#blNineTailsBg)" />
          {/* Fanning flaming Nine-Tails aura */}
          <path
            d="M32,46 C20,40 9,29 8,16 C14,22 18,22 20,26 C15,18 16,10 22,7 C23,14 25,18 28,22 C27,13 30,7 32,5 C34,7 37,13 36,22 C39,18 41,14 42,7 C48,10 49,18 44,26 C46,22 50,22 56,16 C55,29 44,40 32,46 Z"
            fill="url(#blNineTailsFlame)"
            stroke="#450a0a"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Lower side tails */}
          <path
            d="M21,49 C12,48 7,41 8,33 C14,38 18,40 24,42 M43,49 C52,48 57,41 56,33 C50,38 46,40 40,42"
            fill="#ef4444"
            stroke="#450a0a"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Fierce Demon Fox head */}
          <path
            d="M18,29 L22,19 L28,27 L36,27 L42,19 L46,29 L48,41 L32,56 L16,41 Z"
            fill="#ea580c"
            stroke="#2a0707"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Cheek fur highlights */}
          <path
            d="M17,39 L26,44 L32,53 L38,44 L47,39 L44,45 L32,56 L20,45 Z"
            fill="#fed7aa"
            opacity="0.85"
          />
          {/* Fierce slanted crimson-gold slit eyes */}
          <polygon points="21,34 30,37 26,41 21,39" fill="#fef08a" stroke="#450a0a" strokeWidth="1.2" />
          <line x1="25.5" y1="35" x2="25.5" y2="40" stroke="#991b1b" strokeWidth="1.6" />
          <polygon points="43,34 34,37 38,41 43,39" fill="#fef08a" stroke="#450a0a" strokeWidth="1.2" />
          <line x1="38.5" y1="35" x2="38.5" y2="40" stroke="#991b1b" strokeWidth="1.6" />
          {/* Fox snout */}
          <polygon points="29,46 35,46 32,50" fill="#2a0707" />
        </svg>
      );

    case 'healing':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="blHealingBg" cx="50%" cy="48%" r="68%">
              <stop offset="0%" stopColor="#14b8a6" />
              <stop offset="56%" stopColor="#0f766e" />
              <stop offset="100%" stopColor="#042f2e" />
            </radialGradient>
            <linearGradient id="blHealingGlow" x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="#ecfdf5" />
              <stop offset="50%" stopColor="#5eead4" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#blHealingBg)" />
          {/* Radiant medical chakra aura ring */}
          <circle cx="32" cy="32" r="24" fill="#2dd4bf" opacity="0.22" />
          <circle
            cx="32"
            cy="32"
            r="22"
            fill="none"
            stroke="#99f6e4"
            strokeWidth="1.6"
            strokeDasharray="4 3"
            opacity="0.78"
          />
          {/* Mystical Palm healing silhouette */}
          <path
            d="M23,54 L23,41 L16,32 C14.5,30 16.5,27 19,29 L23,33 L23,16 C23,13.5 27,13.5 27,16 L27,29 L29,29 L29,12 C29,9.5 33,9.5 33,12 L33,29 L35,29 L35,14 C35,11.5 39,11.5 39,14 L39,30 L41,30 L41,20 C41,17.5 45,17.5 45,20 L45,39 C45,47 41,53 34,54 Z"
            fill="url(#blHealingGlow)"
            stroke="#064e3b"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Luminous medical chakra cross emblem in center of palm */}
          <path
            d="M32,33 L32,45 M26,39 L38,39"
            stroke="#047857"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            d="M32,33 L32,45 M26,39 L38,39"
            stroke="#ffffff"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Healing chakra sparkles */}
          <circle cx="14" cy="17" r="2.2" fill="#ccfbf1" />
          <circle cx="51" cy="18" r="2" fill="#a7f3d0" />
          <circle cx="51" cy="48" r="2.2" fill="#ffffff" opacity="0.85" />
        </svg>
      );

    case 'sage':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="blSageBg" cx="50%" cy="50%" r="68%">
              <stop offset="0%" stopColor="#ea580c" />
              <stop offset="56%" stopColor="#9a3412" />
              <stop offset="100%" stopColor="#260a03" />
            </radialGradient>
            <radialGradient id="blSageIris" cx="45%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="55%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </radialGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#blSageBg)" />
          {/* Natural energy golden aura ring */}
          <circle cx="32" cy="32" r="24" fill="#fbbf24" opacity="0.2" />
          {/* Red-orange Sage Mode eyelid pigmentation markings */}
          <path
            d="M5,32 C13,13 51,13 59,32 C51,51 13,51 5,32 Z"
            fill="#dc2626"
            stroke="#450a0a"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Outer brow flare marks */}
          <path
            d="M8,22 L17,25 M56,22 L47,25 M10,43 L18,40 M54,43 L46,40"
            stroke="#fde047"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.85"
          />
          {/* Almond Sage eye sclera */}
          <path
            d="M10,32 C17,20 47,20 54,32 C47,44 17,44 10,32 Z"
            fill="#fffbeb"
            stroke="#451a03"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Golden-amber Toad Sage iris */}
          <circle cx="32" cy="32" r="11.5" fill="url(#blSageIris)" stroke="#78350f" strokeWidth="1.8" />
          {/* Iconic wide horizontal Toad Sage pupil bar */}
          <rect x="22" y="29" width="20" height="6" rx="2.5" fill="#110904" />
          {/* Glossy amber-white eye gleam */}
          <circle cx="26" cy="26" r="2.2" fill="#ffffff" opacity="0.9" />
        </svg>
      );

    case 'explosive':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="blExplosiveBg" cx="50%" cy="50%" r="70%">
              <stop offset="0%" stopColor="#ea580c" />
              <stop offset="52%" stopColor="#7c1d12" />
              <stop offset="100%" stopColor="#1a0504" />
            </radialGradient>
            <linearGradient id="blExplosiveBurst" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="45%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#ef4444" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#blExplosiveBg)" />
          {/* Outer shockwave halo */}
          <circle cx="32" cy="32" r="24" fill="none" stroke="#fb923c" strokeWidth="1.6" strokeDasharray="4 3" opacity="0.7" />
          {/* Fiery Bakuton multi-spike detonation starburst */}
          <polygon
            points="32,5 38,19 52,11 45,25 59,30 46,37 54,51 39,45 34,59 27,46 13,53 19,38 5,32 18,25 11,12 26,19"
            fill="url(#blExplosiveBurst)"
            stroke="#450a0a"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Inner incandescent shock core */}
          <polygon
            points="32,16 36,25 46,23 40,31 47,39 37,38 33,48 28,39 18,41 24,32 17,24 27,25"
            fill="#fef08a"
            stroke="#ea580c"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          {/* White-hot detonation center + clay spark specks */}
          <circle cx="32" cy="32" r="6.2" fill="#ffffff" stroke="#f97316" strokeWidth="1.4" />
          <circle cx="11" cy="21" r="1.8" fill="#fef08a" />
          <circle cx="53" cy="21" r="1.8" fill="#fef08a" />
          <circle cx="12" cy="45" r="1.6" fill="#fed7aa" />
          <circle cx="52" cy="45" r="1.6" fill="#fed7aa" />
        </svg>
      );

    case 'puppet':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="blPuppetBg" cx="50%" cy="46%" r="72%">
              <stop offset="0%" stopColor="#991b1b" />
              <stop offset="56%" stopColor="#3f0d12" />
              <stop offset="100%" stopColor="#140507" />
            </radialGradient>
            <linearGradient id="blPuppetWood" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fde6c4" />
              <stop offset="52%" stopColor="#d4a373" />
              <stop offset="100%" stopColor="#7f4f24" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#blPuppetBg)" />
          {/* Puppet controller crossbar at top */}
          <path
            d="M15,12 L49,12 M32,7 L32,17"
            stroke="#fbbf24"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Glowing cyan chakra threads */}
          <path
            d="M18,12 L22,30 M26,12 L28,24 M38,12 L36,24 M46,12 L42,30"
            stroke="#67e8f9"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.9"
          />
          {/* Carved wooden shinobi puppet mask */}
          <path
            d="M19,27 C19,19 45,19 45,27 L43,47 C41,54 36,57 32,57 C28,57 23,54 21,47 Z"
            fill="url(#blPuppetWood)"
            stroke="#2a120a"
            strokeWidth="2"
          />
          {/* Hinged puppet jaw seams & joint rivets */}
          <path
            d="M24,42 L24,54 M40,42 L40,54 M24,45 L40,45"
            stroke="#451a03"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <circle cx="24" cy="45" r="1.4" fill="#fbbf24" />
          <circle cx="40" cy="45" r="1.4" fill="#fbbf24" />
          {/* Hollow dark eye sockets with crimson glow */}
          <ellipse cx="26.5" cy="34" rx="4" ry="3.2" fill="#18080a" />
          <ellipse cx="37.5" cy="34" rx="4" ry="3.2" fill="#18080a" />
          <circle cx="26.5" cy="34" r="1.7" fill="#ef4444" />
          <circle cx="37.5" cy="34" r="1.7" fill="#ef4444" />
          {/* Crimson forehead clan stripe */}
          <path d="M32,23 L35,27 L32,30 L29,27 Z" fill="#dc2626" stroke="#450a0a" strokeWidth="0.9" />
        </svg>
      );
  }
};

export const BloodlineSealTile: React.FC<{ className?: string }> = ({
  className = 'w-full h-full',
}) => (
  <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="blSealBg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#cbb288" />
        <stop offset="50%" stopColor="#9f7e4e" />
        <stop offset="100%" stopColor="#6f522d" />
      </linearGradient>
    </defs>
    <rect width="64" height="64" rx="4" fill="url(#blSealBg)" />
    {/* Traditional parchment lattice / sealing pattern */}
    <rect
      x="4"
      y="4"
      width="56"
      height="56"
      rx="2"
      fill="none"
      stroke="#5c4020"
      strokeWidth="1.6"
      opacity="0.72"
    />
    <path
      d="M4,18 L60,18 M4,46 L60,46 M18,4 L18,60 M46,4 L46,60"
      stroke="#7c5b32"
      strokeWidth="1.1"
      opacity="0.55"
    />
    <circle cx="32" cy="32" r="19" fill="none" stroke="#5c4020" strokeWidth="1.5" strokeDasharray="4 3" opacity="0.65" />
    <circle cx="32" cy="32" r="11" fill="none" stroke="#e7d3ad" strokeWidth="1.2" opacity="0.45" />
    {/* Bold white "Seal" centered with thick crisp black outline matching screenshot */}
    <text
      x="32"
      y="39"
      textAnchor="middle"
      fontFamily="system-ui, -apple-system, sans-serif"
      fontWeight="900"
      fontSize="22"
      fill="#ffffff"
      stroke="#090705"
      strokeWidth="5.2"
      paintOrder="stroke fill"
      letterSpacing="-0.4"
    >
      Seal
    </text>
  </svg>
);

export const BloodlineOpenTile: React.FC<{
  active?: boolean;
  className?: string;
}> = ({ active = true, className = 'w-full h-full' }) => {
  const gradId = active ? 'blOpenActiveBg' : 'blOpenWaitBg';
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          {active ? (
            <>
              <stop offset="0%" stopColor="#d99b38" />
              <stop offset="50%" stopColor="#9a5418" />
              <stop offset="100%" stopColor="#522308" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#8c6d46" />
              <stop offset="50%" stopColor="#634829" />
              <stop offset="100%" stopColor="#3c2915" />
            </>
          )}
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="4" fill={`url(#${gradId})`} />
      {/* Traditional shinobi inner frame & chakra seal rings matching BloodlineSealTile */}
      <rect
        x="4"
        y="4"
        width="56"
        height="56"
        rx="2"
        fill="none"
        stroke={active ? '#fde68a' : '#a88a5d'}
        strokeWidth="1.6"
        opacity={active ? '0.82' : '0.55'}
      />
      <path
        d="M4,18 L60,18 M4,46 L60,46 M18,4 L18,60 M46,4 L46,60"
        stroke={active ? '#f59e0b' : '#7c5f38'}
        strokeWidth="1.1"
        opacity={active ? '0.45' : '0.35'}
      />
      <circle
        cx="32"
        cy="32"
        r="19"
        fill="none"
        stroke={active ? '#fef08a' : '#c9ae82'}
        strokeWidth="1.5"
        strokeDasharray="4 3"
        opacity={active ? '0.78' : '0.45'}
      />
      <circle
        cx="32"
        cy="32"
        r="11"
        fill="none"
        stroke={active ? '#ffffff' : '#d6c19e'}
        strokeWidth="1.2"
        opacity={active ? '0.45' : '0.3'}
      />
      {/* Bold white/gold "Open" centered with thick crisp black outline, same typographic scale as "Seal" */}
      <text
        x="32"
        y="39"
        textAnchor="middle"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontWeight="900"
        fontSize="21"
        fill={active ? '#fef08a' : '#e7dcc8'}
        stroke="#090705"
        strokeWidth="5.2"
        paintOrder="stroke fill"
        letterSpacing="-0.5"
      >
        Open
      </text>
    </svg>
  );
};

/**
 * Dedicated Azure-Gold Mineral Crystal Cluster icon for the Mine "Ores" currency.
 */
export const OreIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 64 64" className={`${className} shrink-0`} aria-hidden="true">
    <defs>
      <radialGradient id="oreBgGlow" cx="50%" cy="52%" r="55%">
        <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.45" />
        <stop offset="65%" stopColor="#f59e0b" stopOpacity="0.18" />
        <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="oreCrystalBlue" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#e0f2fe" />
        <stop offset="40%" stopColor="#38bdf8" />
        <stop offset="100%" stopColor="#0369a1" />
      </linearGradient>
      <linearGradient id="oreCrystalGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fef9c3" />
        <stop offset="48%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#92400e" />
      </linearGradient>
    </defs>
    <circle cx="32" cy="34" r="28" fill="url(#oreBgGlow)" />
    {/* Rocky ore base */}
    <path
      d="M11 46 L18 35 L46 35 L53 46 L46 56 L18 56 Z"
      fill="#473524"
      stroke="#1c1108"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <path d="M18 35 L32 42 L46 35 L44 49 L20 49 Z" fill="#6b4f34" opacity="0.7" />
    {/* Left golden mineral crystal */}
    <polygon
      points="17,44 12,24 21,16 28,28 26,44"
      fill="url(#oreCrystalGold)"
      stroke="#451a03"
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    <polygon points="12,24 21,16 21,34 17,41" fill="#fef08a" opacity="0.55" />
    {/* Right golden mineral shard */}
    <polygon
      points="39,44 43,23 52,20 52,36 46,45"
      fill="url(#oreCrystalGold)"
      stroke="#451a03"
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    {/* Central tall azure crystal */}
    <polygon
      points="24,45 25,18 33,6 42,18 40,45"
      fill="url(#oreCrystalBlue)"
      stroke="#0c4a6e"
      strokeWidth="2.3"
      strokeLinejoin="round"
    />
    <polygon points="33,6 25,18 32,25 33,42" fill="#ffffff" opacity="0.48" />
    {/* Bright ore glints */}
    <circle cx="31" cy="14" r="2.2" fill="#ffffff" />
    <circle cx="19" cy="22" r="1.6" fill="#fef9c3" />
    <circle cx="48" cy="25" r="1.6" fill="#fde047" />
  </svg>
);

/**
 * Dedicated Forged Anvil / Runic Ingot Stone icons for Forge Stone 1..5
 * (distinct from hexagonal ChakraStoneIcon; progressive tiers: Bronze, Silver, Gold, Amethyst, Ruby).
 */
export const ForgeStoneIcon: React.FC<{ tier: number; className?: string }> = ({
  tier,
  className = 'w-8 h-8',
}) => {
  const safeTier = Math.max(1, Math.min(5, Math.floor(tier || 1)));
  const item = MINE_SHOP_ITEMS[safeTier - 1] ?? MINE_SHOP_ITEMS[0];
  const { light, main, dark, rim } = item.colors;
  const bgId = `forgeStoneBg-${safeTier}`;
  const ingotId = `forgeStoneIngot-${safeTier}`;

  return (
    <svg viewBox="0 0 64 64" className={`${className} shrink-0`} aria-hidden="true">
      <defs>
        <radialGradient id={bgId} cx="50%" cy="46%" r="60%">
          <stop offset="0%" stopColor={light} stopOpacity="0.34" />
          <stop offset="65%" stopColor={dark} stopOpacity="0.88" />
          <stop offset="100%" stopColor="#0f0906" />
        </radialGradient>
        <linearGradient id={ingotId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={light} />
          <stop offset="48%" stopColor={main} />
          <stop offset="100%" stopColor={dark} />
        </linearGradient>
      </defs>

      {/* Forged dark obsidian backdrop */}
      <rect x="2" y="2" width="60" height="60" rx="8" fill={`url(#${bgId})`} stroke={rim} strokeWidth="1.6" />

      {/* Beveled square-octagonal metallic forge stone tablet */}
      <polygon
        points="18,9 46,9 55,18 55,46 46,55 18,55 9,46 9,18"
        fill={`url(#${ingotId})`}
        stroke="#160c06"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Inner beveled highlight rim */}
      <polygon
        points="20,13 44,13 51,20 51,44 44,51 20,51 13,44 13,20"
        fill="none"
        stroke={light}
        strokeWidth="1.3"
        opacity="0.72"
      />

      {/* Forged Anvil Silhouette centered on stone */}
      <path
        d="M18,26 H46 L49,29 L43,35 H37 L41,44 H23 L27,35 H22 L15,29 Z"
        fill="#1c110a"
        stroke={light}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Glowing forging ember spark above anvil */}
      <polygon
        points="32,16 35,21 40,22 35,25 32,29 29,25 24,22 29,21"
        fill={light}
        stroke={dark}
        strokeWidth="1"
      />

      {/* Numeric Tier badge bottom-right */}
      <rect
        x="42"
        y="42"
        width="16"
        height="16"
        rx="4"
        fill="#140b06"
        stroke={rim}
        strokeWidth="1.4"
      />
      <text
        x="50"
        y="53.5"
        textAnchor="middle"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontWeight="900"
        fontSize="11.5"
        fill={light}
      >
        {safeTier}
      </text>
    </svg>
  );
};

/**
 * Dedicated Crimson-Gold Runic Gemstone icon for Bloodline Stone
 * (distinct from hexagonal ChakraStoneIcon and octagonal anvil ForgeStoneIcon).
 */
export const BloodlineStoneIcon: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <svg viewBox="0 0 64 64" className={`${className} shrink-0`} aria-hidden="true">
    <defs>
      <radialGradient id="bloodlineStoneBg" cx="50%" cy="46%" r="60%">
        <stop offset="0%" stopColor="#fb7185" stopOpacity="0.34" />
        <stop offset="58%" stopColor="#4c0519" stopOpacity="0.92" />
        <stop offset="100%" stopColor="#120408" />
      </radialGradient>
      <linearGradient id="bloodlineStoneFacet" x1="12%" y1="6%" x2="88%" y2="94%">
        <stop offset="0%" stopColor="#fda4af" />
        <stop offset="32%" stopColor="#e11d48" />
        <stop offset="72%" stopColor="#9f1239" />
        <stop offset="100%" stopColor="#4c0519" />
      </linearGradient>
      <linearGradient id="bloodlineStoneGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="50%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#92400e" />
      </linearGradient>
      <radialGradient id="bloodlineStoneCore" cx="50%" cy="48%" r="48%">
        <stop offset="0%" stopColor="#fffbeb" />
        <stop offset="45%" stopColor="#fde047" />
        <stop offset="100%" stopColor="#e11d48" stopOpacity="0.2" />
      </radialGradient>
    </defs>

    {/* Obsidian-crimson backdrop */}
    <rect
      x="2"
      y="2"
      width="60"
      height="60"
      rx="9"
      fill="url(#bloodlineStoneBg)"
      stroke="url(#bloodlineStoneGold)"
      strokeWidth="1.8"
    />

    {/* Subtle golden corner filigree */}
    <path
      d="M8 14 V8 H14 M50 8 H56 V14 M56 50 V56 H50 M14 56 H8 V50"
      fill="none"
      stroke="#fcd34d"
      strokeWidth="1.4"
      strokeLinecap="round"
      opacity="0.7"
    />

    {/* Faceted crimson diamond / rhombus talisman gem */}
    <polygon
      points="32,6 54,28 32,58 10,28"
      fill="url(#bloodlineStoneFacet)"
      stroke="#1e060b"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    {/* Upper bright facet sheen */}
    <polygon points="32,8 51,28 32,25 13,28" fill="#fecdd3" opacity="0.28" />
    {/* Right shadow facet */}
    <polygon points="32,25 51,28 32,55" fill="#4c0519" opacity="0.34" />

    {/* Golden filigree rim inside the gem */}
    <polygon
      points="32,11 49,28 32,53 15,28"
      fill="none"
      stroke="url(#bloodlineStoneGold)"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />

    {/* Glowing runic crest & bloodline helix core */}
    <circle cx="32" cy="30" r="10.5" fill="#2b0610" stroke="url(#bloodlineStoneGold)" strokeWidth="1.7" />
    <circle cx="32" cy="30" r="6.8" fill="url(#bloodlineStoneCore)" opacity="0.85" />
    {/* Three-point bloodline seal rune */}
    <path
      d="M32 22.5 C35.2 26.2 35.8 29.8 32 31.8 C28.2 29.8 28.8 26.2 32 22.5 Z"
      fill="#7f1d1d"
      stroke="#fef08a"
      strokeWidth="0.9"
    />
    <path
      d="M25.5 34 C28.2 30.8 31.2 30.4 32 32.8 C29.8 35.2 27 35.8 25.5 34 Z"
      fill="#7f1d1d"
      stroke="#fef08a"
      strokeWidth="0.9"
    />
    <path
      d="M38.5 34 C35.8 30.8 32.8 30.4 32 32.8 C34.2 35.2 37 35.8 38.5 34 Z"
      fill="#7f1d1d"
      stroke="#fef08a"
      strokeWidth="0.9"
    />
    <circle cx="32" cy="30.5" r="2.2" fill="#fffbeb" />

    {/* Top & bottom golden spark accents */}
    <circle cx="32" cy="14.5" r="1.5" fill="#fef08a" />
    <circle cx="32" cy="48.5" r="1.4" fill="#fde047" />
  </svg>
);

const CURSED_SEAL_TIER_PALETTE: Record<
  CursedSealTier,
  {
    main: string;
    light: string;
    mid: string;
    dark: string;
    bgMid: string;
    rim: string;
  }
> = {
  1: {
    main: '#22c55e',
    light: '#bbf7d0',
    mid: '#16a34a',
    dark: '#052e16',
    bgMid: '#14532d',
    rim: '#4ade80',
  },
  2: {
    main: '#3b82f6',
    light: '#bfdbfe',
    mid: '#2563eb',
    dark: '#0c1a3a',
    bgMid: '#1e3a8a',
    rim: '#60a5fa',
  },
  3: {
    main: '#ef4444',
    light: '#fecaca',
    mid: '#dc2626',
    dark: '#250608',
    bgMid: '#7f1d1d',
    rim: '#f87171',
  },
};

export const CursedSealIcon: React.FC<{
  typeId: CursedSealTypeId;
  tier: CursedSealTier;
  className?: string;
}> = ({ typeId, tier, className = 'w-10 h-10' }) => {
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const p = CURSED_SEAL_TIER_PALETTE[tier] ?? CURSED_SEAL_TIER_PALETTE[1];
  const bgId = `cs-bg-${uid}`;
  const auraId = `cs-aura-${uid}`;
  const fillId = `cs-fill-${uid}`;

  const renderSigil = () => {
    switch (typeId) {
      case 'wrath':
        // Jagged shinobi fury crest & glowing berserk core
        return (
          <g>
            {/* Outer jagged fury spikes */}
            <polygon
              points="32,10 36,21 48,14 42,26 54,32 42,38 48,50 36,43 32,54 28,43 16,50 22,38 10,32 22,26 16,14 28,21"
              fill={`url(#${fillId})`}
              stroke={p.dark}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            {/* Inner cursed fury ring */}
            <circle cx="32" cy="32" r="9.5" fill={p.dark} stroke={p.light} strokeWidth="1.5" />
            {/* Slit wrath eye / spark */}
            <path d="M24.5,32 Q32,25.5 39.5,32 Q32,38.5 24.5,32 Z" fill={p.light} />
            <polygon points="32,27.5 34.4,32 32,36.5 29.6,32" fill={p.dark} />
          </g>
        );

      case 'fire':
        // Three-tongued blazing shinobi flame emblem
        return (
          <g>
            {/* Main rising blaze */}
            <path
              d="M32,10 C39,18 47,25 47,36 C47,46 40.5,53 32,53 C23.5,53 17,46 17,36 C17,27 22,22 25,18 C24.5,23 26.5,25 28.5,24 C27.5,18 29.5,13 32,10 Z"
              fill={`url(#${fillId})`}
              stroke={p.dark}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            {/* Side licking fire wisps */}
            <path
              d="M17,38 C13,34 13,27 17,23 C16.5,27 18,30 20,31"
              fill="none"
              stroke={p.rim}
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            <path
              d="M47,38 C51,34 51,27 47,23 C47.5,27 46,30 44,31"
              fill="none"
              stroke={p.rim}
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            {/* Incandescent inner flame tongue */}
            <path
              d="M32,24 C36.5,30 39,35 38,41.5 C37.2,46 34.8,49 32,49 C29.2,49 26.8,46 26,41.5 C25,35 27.5,30 32,24 Z"
              fill={p.light}
              opacity="0.92"
            />
            <path
              d="M32,33 C34,36.5 34.8,40 32,44.5 C29.2,40 30,36.5 32,33 Z"
              fill={p.dark}
              opacity="0.82"
            />
          </g>
        );

      case 'water':
        // Swirling twin-tide water vortex & droplet core
        return (
          <g>
            {/* Outer sweeping torrent spiral */}
            <path
              d="M16,38 C14,24 23,13 35,14 C46,15 52,25 49,36 C46,46 36,52 26,50"
              fill="none"
              stroke={p.rim}
              strokeWidth="3.6"
              strokeLinecap="round"
            />
            <path
              d="M48,26 C50,40 41,51 29,50 C18,49 12,39 15,28 C18,18 28,12 38,14"
              fill="none"
              stroke={p.main}
              strokeWidth="2.4"
              strokeLinecap="round"
              opacity="0.85"
            />
            {/* Central chakra water droplet */}
            <path
              d="M32,17 C38,26 42,32 42,37.5 C42,43.2 37.5,47.5 32,47.5 C26.5,47.5 22,43.2 22,37.5 C22,32 26,26 32,17 Z"
              fill={`url(#${fillId})`}
              stroke={p.dark}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            {/* Glossy ripple highlight */}
            <path
              d="M27.5,36 C27.5,32 29.5,28 32,24.5"
              fill="none"
              stroke={p.light}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle cx="35.5" cy="39.5" r="2.2" fill={p.light} opacity="0.85" />
          </g>
        );

      case 'stone':
        // Hexagonal earth monolith / crystal shield sigil
        return (
          <g>
            {/* Outer beveled hexagonal rock slab */}
            <polygon
              points="32,10 50,20 50,44 32,54 14,44 14,20"
              fill={`url(#${fillId})`}
              stroke={p.dark}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Top bright facet */}
            <polygon
              points="32,12 48,21 32,29 16,21"
              fill={p.light}
              opacity="0.48"
            />
            {/* Carved inner earth diamond */}
            <polygon
              points="32,21 42,32 32,44 22,32"
              fill={p.dark}
              stroke={p.light}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            {/* Geometric rune lines */}
            <path
              d="M32,25 L32,40 M26,32 L38,32"
              stroke={p.rim}
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M14,20 L22,32 M50,20 L42,32 M32,54 L32,44"
              stroke={p.dark}
              strokeWidth="1.3"
              opacity="0.7"
            />
          </g>
        );

      case 'wind':
        // Swirling 3-blade shinobi cyclone / razor gale pinwheel
        return (
          <g>
            {/* Three curved gale blades rotated 120 deg */}
            <g fill={`url(#${fillId})`} stroke={p.dark} strokeWidth="1.5" strokeLinejoin="round">
              <path d="M32,28 C32,17 40,10 50,13 C44,17 42,24 38,29 Z" />
              <path
                d="M32,28 C32,17 40,10 50,13 C44,17 42,24 38,29 Z"
                transform="rotate(120 32 32)"
              />
              <path
                d="M32,28 C32,17 40,10 50,13 C44,17 42,24 38,29 Z"
                transform="rotate(240 32 32)"
              />
            </g>
            {/* Motion wind arcs */}
            <path
              d="M16,20 A20,20 0 0,1 42,14"
              fill="none"
              stroke={p.light}
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.85"
            />
            <path
              d="M48,44 A20,20 0 0,1 22,50"
              fill="none"
              stroke={p.light}
              strokeWidth="1.6"
              strokeLinecap="round"
              opacity="0.85"
            />
            {/* Cyclone core */}
            <circle cx="32" cy="32" r="6" fill={p.dark} stroke={p.light} strokeWidth="1.7" />
            <circle cx="32" cy="32" r="2.4" fill={p.light} />
          </g>
        );

      case 'devil':
        // Horned oni / cursed demon crest
        return (
          <g>
            {/* Sweeping twin demonic horns */}
            <path
              d="M22,25 C14,20 13,12 18,9 C18,14 21,17 26,19 Z"
              fill={p.light}
              stroke={p.dark}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M42,25 C50,20 51,12 46,9 C46,14 43,17 38,19 Z"
              fill={p.light}
              stroke={p.dark}
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Demon mask skull silhouette */}
            <path
              d="M18,24 C18,18 46,18 46,24 L44,41 L37,51 L32,48 L27,51 L20,41 Z"
              fill={`url(#${fillId})`}
              stroke={p.dark}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            {/* Forehead cursed seal diamond */}
            <polygon points="32,21 35,25 32,29 29,25" fill={p.dark} />
            {/* Glowing fierce demon eyes */}
            <polygon points="22,30 29.5,33 23.5,36" fill={p.light} stroke={p.dark} strokeWidth="0.9" />
            <polygon points="42,30 34.5,33 40.5,36" fill={p.light} stroke={p.dark} strokeWidth="0.9" />
            {/* Fanged grin */}
            <path
              d="M24.5,41 Q32,45.5 39.5,41"
              fill="none"
              stroke={p.dark}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <polygon points="26.5,41 28.5,45.5 30,42" fill={p.light} />
            <polygon points="37.5,41 35.5,45.5 34,42" fill={p.light} />
          </g>
        );
    }
  };

  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={bgId} cx="50%" cy="46%" r="60%">
          <stop offset="0%" stopColor={p.bgMid} />
          <stop offset="68%" stopColor={p.dark} />
          <stop offset="100%" stopColor="#09070a" />
        </radialGradient>
        <radialGradient id={auraId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={p.light} stopOpacity="0.45" />
          <stop offset="55%" stopColor={p.main} stopOpacity="0.22" />
          <stop offset="100%" stopColor={p.dark} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={fillId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={p.light} />
          <stop offset="48%" stopColor={p.main} />
          <stop offset="100%" stopColor={p.mid} />
        </linearGradient>
      </defs>

      {/* Ornate dark obsidian seal medallion */}
      <circle cx="32" cy="32" r="30" fill={`url(#${bgId})`} stroke={p.rim} strokeWidth="2" />
      <circle cx="32" cy="32" r="27" fill={`url(#${auraId})`} />
      {/* Runic containment dashed ring */}
      <circle
        cx="32"
        cy="32"
        r="25.5"
        fill="none"
        stroke={p.rim}
        strokeWidth="1.25"
        strokeDasharray="4.5 3.5"
        opacity="0.78"
      />
      {/* Cardinal seal pips */}
      <circle cx="32" cy="5.5" r="1.5" fill={p.light} />
      <circle cx="32" cy="58.5" r="1.5" fill={p.light} />
      <circle cx="5.5" cy="32" r="1.5" fill={p.light} />
      <circle cx="58.5" cy="32" r="1.5" fill={p.light} />

      {renderSigil()}
    </svg>
  );
};
