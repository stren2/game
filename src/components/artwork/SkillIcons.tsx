import React from 'react';
import { SkillIconKey } from '../../types/game';

export const SkillIconArt: React.FC<{ iconKey: SkillIconKey; className?: string }> = ({
  iconKey,
  className = 'w-full h-full',
}) => {
  switch (iconKey) {
    case 'heart-hands':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="skillHeartBg" cx="50%" cy="45%" r="65%">
              <stop offset="0%" stopColor="#94a3b8" />
              <stop offset="55%" stopColor="#475569" />
              <stop offset="100%" stopColor="#1e293b" />
            </radialGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#skillHeartBg)" />
          {/* Radiant glow behind hands */}
          <circle cx="32" cy="24" r="14" fill="#fbcfe8" opacity="0.35" />
          {/* Two cupped hands */}
          <path
            d="M8,40 C12,35 19,36 24,42 L31,45 L31,52 L14,52 L6,45 Z"
            fill="#f3d2b3"
            stroke="#3f2314"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M56,40 C52,35 45,36 40,42 L33,45 L33,52 L50,52 L58,45 Z"
            fill="#f3d2b3"
            stroke="#3f2314"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Glowing crimson-pink heart seal */}
          <path
            d="M32,37 C23,31 19,25 19,20 C19,15.5 22.8,12.5 27,12.5 C29.8,12.5 31.3,14 32,15.6 C32.7,14 34.2,12.5 37,12.5 C41.2,12.5 45,15.5 45,20 C45,25 41,31 32,37 Z"
            fill="#f43f5e"
            stroke="#7f1d1d"
            strokeWidth="2"
          />
          <path d="M25,18 C25,16 27,15 28.5,16" stroke="#ffe4e6" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      );

    case 'shinra-tensei':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="shinraBg" cx="50%" cy="45%" r="65%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="45%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#090d16" />
            </radialGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#shinraBg)" />
          {/* Repulsion beams */}
          <g strokeWidth="2.4" strokeLinecap="round">
            <line x1="32" y1="30" x2="10" y2="12" stroke="#22d3ee" />
            <line x1="32" y1="30" x2="54" y2="12" stroke="#f43f5e" />
            <line x1="32" y1="30" x2="8" y2="34" stroke="#4ade80" />
            <line x1="32" y1="30" x2="56" y2="34" stroke="#facc15" />
            <line x1="32" y1="30" x2="14" y2="54" stroke="#f97316" />
            <line x1="32" y1="30" x2="50" y2="54" stroke="#38bdf8" />
          </g>
          {/* Central black shinobi silhouette */}
          <circle cx="32" cy="20" r="6" fill="#09090b" stroke="#facc15" strokeWidth="1.2" />
          <path d="M24,28 L40,28 L45,52 L36,52 L32,40 L28,52 L19,52 Z" fill="#09090b" stroke="#a855f7" strokeWidth="1.2" />
        </svg>
      );

    case 'rasengan':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="4" fill="#0f172a" />
          <circle cx="32" cy="32" r="21" fill="#0ea5e9" opacity="0.35" />
          <circle cx="32" cy="32" r="15" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="2.2" />
          <path d="M22,29 Q32,19 42,29 Q35,41 23,35" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="32" cy="32" r="5" fill="#ffffff" />
        </svg>
      );

    case 'chidori':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="4" fill="#0c1426" />
          <circle cx="32" cy="32" r="19" fill="#38bdf8" opacity="0.3" />
          <path
            d="M36,8 L22,30 L34,30 L26,56 L46,28 L34,28 Z"
            fill="#e0f2fe"
            stroke="#38bdf8"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M12,18 L22,24 M52,18 L42,24 M12,46 L22,40 M52,46 L42,40" stroke="#7dd3fc" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'fireball':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="4" fill="#2a0a04" />
          <path
            d="M32,9 C42,20 50,28 50,39 C50,49 42,56 32,56 C22,56 14,49 14,39 C14,29 22,22 28,17 C27,23 30,26 32,26 C35,20 33,14 32,9 Z"
            fill="#f97316"
            stroke="#7c2d12"
            strokeWidth="2"
          />
          <circle cx="32" cy="40" r="9" fill="#fde047" />
        </svg>
      );

    case 'active-fire-ball':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="activeFireBallBg" cx="50%" cy="52%" r="68%">
              <stop offset="0%" stopColor="#7c1d0c" />
              <stop offset="55%" stopColor="#2c0905" />
              <stop offset="100%" stopColor="#0d0404" />
            </radialGradient>
            <radialGradient id="activeFireBallAura" cx="50%" cy="52%" r="55%">
              <stop offset="0%" stopColor="#fef08a" stopOpacity="0.95" />
              <stop offset="45%" stopColor="#f97316" stopOpacity="0.88" />
              <stop offset="82%" stopColor="#dc2626" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#7f1d1d" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="activeFireBallCore" cx="44%" cy="42%" r="58%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="28%" stopColor="#fef08a" />
              <stop offset="68%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#b91c1c" />
            </radialGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#activeFireBallBg)" />
          {/* Ambient radial flame glow */}
          <circle cx="32" cy="34" r="28" fill="url(#activeFireBallAura)" />
          {/* Outer swirling shinobi flames */}
          <path
            d="M32,5 C38,14 45,12 43,21 C51,22 57,29 53,39 C56,46 49,55 40,56 C35,60 28,60 24,56 C14,55 8,47 11,38 C7,29 13,20 21,20 C19,12 27,13 32,5 Z"
            fill="#dc2626"
            stroke="#7f1d1d"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Mid flame tongues */}
          <path
            d="M32,11 C38,18 48,24 48,36 C48,47 41,54 32,54 C23,54 16,47 16,36 C16,25 23,19 28,15 C28,20 30,22 32,22 C35,18 33,14 32,11 Z"
            fill="#f97316"
            stroke="#9a3412"
            strokeWidth="1.2"
          />
          {/* Incandescent Fire Ball sphere */}
          <circle
            cx="32"
            cy="37"
            r="13.5"
            fill="url(#activeFireBallCore)"
            stroke="#fed7aa"
            strokeWidth="1.4"
          />
          {/* Swirling chakra flame ring around sphere */}
          <path
            d="M17,34 C20,25 32,22 44,28 C51,32 50,43 41,47"
            fill="none"
            stroke="#fef08a"
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.9"
          />
          <path
            d="M46,41 C41,49 28,51 20,44 C14,39 16,30 23,27"
            fill="none"
            stroke="#fb923c"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.85"
          />
          {/* Bright inner highlight & sparks */}
          <circle cx="29" cy="34" r="4.8" fill="#ffffff" opacity="0.85" />
          <circle cx="13" cy="15" r="1.8" fill="#fde047" />
          <circle cx="52" cy="16" r="1.6" fill="#fb923c" />
          <circle cx="54" cy="49" r="1.5" fill="#fde047" />
          <circle cx="11" cy="49" r="1.4" fill="#f97316" />
        </svg>
      );

    case 'active-curse-mark':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="activeCurseMarkBg" cx="50%" cy="50%" r="68%">
              <stop offset="0%" stopColor="#3b0764" />
              <stop offset="56%" stopColor="#1b0628" />
              <stop offset="100%" stopColor="#09030f" />
            </radialGradient>
            <radialGradient id="activeCurseMarkAura" cx="50%" cy="50%" r="54%">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.88" />
              <stop offset="48%" stopColor="#9333ea" stopOpacity="0.62" />
              <stop offset="84%" stopColor="#4c1d95" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#09030f" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="activeCurseMarkSeal" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fca5a5" />
              <stop offset="38%" stopColor="#dc2626" />
              <stop offset="100%" stopColor="#450a0a" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#activeCurseMarkBg)" />
          {/* Ambient cursed chakra aura */}
          <circle cx="32" cy="32" r="28" fill="url(#activeCurseMarkAura)" />
          {/* Dark cursed chakra flames & seal veins */}
          <path
            d="M8,16 Q16,22 20,27 M56,15 Q48,21 44,27 M10,50 Q18,44 23,40 M54,50 Q46,44 41,40"
            fill="none"
            stroke="#c084fc"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.72"
          />
          {/* Outer containment seal ring */}
          <circle
            cx="32"
            cy="32"
            r="22"
            fill="none"
            stroke="#a855f7"
            strokeWidth="1.6"
            strokeDasharray="6 3"
            opacity="0.85"
          />
          <circle
            cx="32"
            cy="32"
            r="16"
            fill="#14041f"
            fillOpacity="0.78"
            stroke="#f43f5e"
            strokeWidth="1.4"
          />
          {/* Three Curse Mark Heaven Tomoe arranged radially */}
          <g fill="url(#activeCurseMarkSeal)" stroke="#0f0318" strokeWidth="1.2" strokeLinejoin="round">
            <path d="M32,12 C38,12 42,16.5 41.5,21.5 C41,25 37.5,26.5 34.5,25 C36.2,22.8 35.8,19.5 32.5,19 C28.6,18.5 26.2,21.8 25.4,19.2 C24.6,15.2 27.8,12 32,12 Z" />
            <path
              d="M32,12 C38,12 42,16.5 41.5,21.5 C41,25 37.5,26.5 34.5,25 C36.2,22.8 35.8,19.5 32.5,19 C28.6,18.5 26.2,21.8 25.4,19.2 C24.6,15.2 27.8,12 32,12 Z"
              transform="rotate(120 32 32)"
            />
            <path
              d="M32,12 C38,12 42,16.5 41.5,21.5 C41,25 37.5,26.5 34.5,25 C36.2,22.8 35.8,19.5 32.5,19 C28.6,18.5 26.2,21.8 25.4,19.2 C24.6,15.2 27.8,12 32,12 Z"
              transform="rotate(240 32 32)"
            />
          </g>
          {/* Glowing cursed core */}
          <circle cx="32" cy="32" r="4.5" fill="#fecaca" stroke="#b91c1c" strokeWidth="1.4" />
          <circle cx="32" cy="32" r="1.8" fill="#ffffff" />
          {/* Cursed chakra sparks */}
          <circle cx="13" cy="14" r="1.6" fill="#e879f9" />
          <circle cx="51" cy="15" r="1.5" fill="#f43f5e" />
          <circle cx="52" cy="51" r="1.6" fill="#c084fc" />
          <circle cx="12" cy="51" r="1.4" fill="#fb7185" />
        </svg>
      );

    case 'active-c0-dragon':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="c0DragonBg" cx="50%" cy="50%" r="68%">
              <stop offset="0%" stopColor="#7f1d1d" />
              <stop offset="52%" stopColor="#3b0a0a" />
              <stop offset="100%" stopColor="#0f0404" />
            </radialGradient>
            <radialGradient id="c0DragonBlast" cx="50%" cy="50%" r="54%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
              <stop offset="28%" stopColor="#fef08a" stopOpacity="0.94" />
              <stop offset="58%" stopColor="#f97316" stopOpacity="0.72" />
              <stop offset="84%" stopColor="#dc2626" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#0f0404" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="c0ClayBody" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fffbeb" />
              <stop offset="55%" stopColor="#f5e6c8" />
              <stop offset="100%" stopColor="#b49a74" />
            </linearGradient>
            <linearGradient id="c0WingGlow" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="55%" stopColor="#fb923c" />
              <stop offset="100%" stopColor="#b91c1c" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#c0DragonBg)" />
          {/* Radiant C0 detonation shockwave */}
          <circle cx="32" cy="32" r="30" fill="url(#c0DragonBlast)" />
          {/* Starburst detonation rays */}
          <path
            d="M32,3 L35.5,19 L49,9 L41,23 L60,22 L44,31 L59,42 L42,39 L47,56 L34,44 L32,61 L30,44 L17,56 L22,39 L5,42 L20,31 L4,22 L23,23 L15,9 L28.5,19 Z"
            fill="url(#c0WingGlow)"
            opacity="0.78"
          />
          {/* Expanding shockwave ring */}
          <circle
            cx="32"
            cy="32"
            r="23"
            fill="none"
            stroke="#fde047"
            strokeWidth="1.5"
            strokeDasharray="5 3"
            opacity="0.88"
          />
          {/* Explosive Clay Dragon Silhouette (spread wings & fierce jaws) */}
          <g stroke="#291208" strokeWidth="1.35" strokeLinejoin="round" strokeLinecap="round">
            {/* Left & Right Clay Wings */}
            <path
              d="M27,31 L10,19 L14,29 L8,33 L18,36 L14,42 L27,37 Z"
              fill="url(#c0ClayBody)"
            />
            <path
              d="M37,31 L54,19 L50,29 L56,33 L46,36 L50,42 L37,37 Z"
              fill="url(#c0ClayBody)"
            />
            {/* Dragon Neck & Horned Head */}
            <path
              d="M27,45 Q32,49 37,45 L36,34 L41,26 L38,16 L34,21 L32,14 L30,21 L26,16 L23,26 L28,34 Z"
              fill="url(#c0ClayBody)"
            />
          </g>
          {/* Glowing C0 Core / Heart Mouth */}
          <circle cx="32" cy="34" r="6.2" fill="#dc2626" stroke="#fef08a" strokeWidth="1.4" />
          <circle cx="32" cy="34" r="3.4" fill="#fef08a" />
          <circle cx="32" cy="34" r="1.6" fill="#ffffff" />
          {/* Dragon glowing eyes */}
          <circle cx="29.4" cy="24.5" r="1.3" fill="#ef4444" />
          <circle cx="34.6" cy="24.5" r="1.3" fill="#ef4444" />
          {/* Detonation sparks */}
          <circle cx="11" cy="12" r="1.6" fill="#fef08a" />
          <circle cx="53" cy="12" r="1.5" fill="#fb923c" />
          <circle cx="53" cy="53" r="1.6" fill="#fef08a" />
          <circle cx="11" cy="53" r="1.4" fill="#f87171" />
        </svg>
      );

    case 'passive-earth-wall':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="earthWallBg" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#3b2614" />
              <stop offset="55%" stopColor="#26170b" />
              <stop offset="100%" stopColor="#120a04" />
            </linearGradient>
            <radialGradient id="earthWallGlow" cx="50%" cy="62%" r="55%">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.65" />
              <stop offset="55%" stopColor="#b45309" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#120a04" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="earthWallStone" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#d6b48a" />
              <stop offset="35%" stopColor="#9c7349" />
              <stop offset="75%" stopColor="#654629" />
              <stop offset="100%" stopColor="#3c2614" />
            </linearGradient>
            <linearGradient id="earthWallSide" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7c5734" />
              <stop offset="100%" stopColor="#2f1c0e" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#earthWallBg)" />
          <circle cx="32" cy="36" r="28" fill="url(#earthWallGlow)" />
          {/* Rising golden earth-release shockwave */}
          <path
            d="M6,53 Q32,45 58,53"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.85"
          />
          {/* Left & right angled rock pillars */}
          <polygon
            points="7,54 11,22 20,17 21,54"
            fill="url(#earthWallSide)"
            stroke="#241307"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <polygon
            points="57,54 53,22 44,17 43,54"
            fill="url(#earthWallSide)"
            stroke="#241307"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Main massive shinobi Earth Wall bastion */}
          <polygon
            points="16,54 19,14 32,10 45,14 48,54"
            fill="url(#earthWallStone)"
            stroke="#1e1005"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Top stone bevel highlights */}
          <polyline
            points="19,15 32,11 45,15"
            fill="none"
            stroke="#fef3c7"
            strokeWidth="1.4"
            opacity="0.7"
          />
          {/* Carved shinobi earth-style shield emblem & fissures */}
          <polygon
            points="32,19 40,24 38,38 32,44 26,38 24,24"
            fill="#472d16"
            stroke="#fbbf24"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M32,23 L32,40 M27.5,28.5 L36.5,28.5 M28.5,34 L35.5,34"
            fill="none"
            stroke="#fde68a"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          {/* Rock cracks */}
          <path
            d="M19,32 L23,35 L21,41 M45,30 L41,34 L43,40 M12,35 L16,38 M52,36 L48,39"
            fill="none"
            stroke="#2b1709"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          {/* Ground debris stones */}
          <polygon points="9,56 14,50 19,56" fill="#785331" stroke="#1e1005" strokeWidth="1" />
          <polygon points="45,56 50,49 56,56" fill="#785331" stroke="#1e1005" strokeWidth="1" />
          <circle cx="14" cy="14" r="1.5" fill="#fcd34d" opacity="0.85" />
          <circle cx="51" cy="13" r="1.4" fill="#fbbf24" opacity="0.85" />
        </svg>
      );

    case 'passive-shadow-clone-allies':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="cloneAlliesBg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0f2b2e" />
              <stop offset="55%" stopColor="#091a22" />
              <stop offset="100%" stopColor="#050b12" />
            </linearGradient>
            <radialGradient id="cloneAlliesAura" cx="50%" cy="48%" r="54%">
              <stop offset="0%" stopColor="#34d399" stopOpacity="0.6" />
              <stop offset="60%" stopColor="#0284c7" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#050b12" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="cloneSilhouetteMain" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#e2e8f0" />
              <stop offset="45%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#0c4a6e" />
            </linearGradient>
            <linearGradient id="cloneSilhouetteSide" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#99f6e4" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#0f766e" stopOpacity="0.72" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#cloneAlliesBg)" />
          <circle cx="32" cy="32" r="28" fill="url(#cloneAlliesAura)" />
          {/* Wind & Earth swirl rings */}
          <path
            d="M8,46 Q32,37 56,46"
            fill="none"
            stroke="#5eead4"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.75"
          />
          <path
            d="M12,20 Q32,10 52,20"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="1.3"
            strokeDasharray="4 3"
            opacity="0.75"
          />
          {/* Back-left & back-right shadow clone silhouettes */}
          <g opacity="0.78">
            <circle cx="15" cy="24" r="5" fill="url(#cloneSilhouetteSide)" stroke="#042f2e" strokeWidth="1.1" />
            <path
              d="M7,49 C7,36 11,31 15,31 C19,31 23,36 23,49 Z"
              fill="url(#cloneSilhouetteSide)"
              stroke="#042f2e"
              strokeWidth="1.1"
            />
            <circle cx="49" cy="24" r="5" fill="url(#cloneSilhouetteSide)" stroke="#042f2e" strokeWidth="1.1" />
            <path
              d="M41,49 C41,36 45,31 49,31 C53,31 57,36 57,49 Z"
              fill="url(#cloneSilhouetteSide)"
              stroke="#042f2e"
              strokeWidth="1.1"
            />
          </g>
          {/* Center lead shinobi clone */}
          <circle cx="32" cy="21" r="6.8" fill="url(#cloneSilhouetteMain)" stroke="#082f49" strokeWidth="1.4" />
          {/* Headband glint */}
          <rect x="26.5" y="17.5" width="11" height="2.4" rx="1" fill="#fde047" stroke="#082f49" strokeWidth="0.7" />
          <path
            d="M21,52 C21,36 25.5,30 32,30 C38.5,30 43,36 43,52 Z"
            fill="url(#cloneSilhouetteMain)"
            stroke="#082f49"
            strokeWidth="1.4"
          />
          {/* Hand seal cross glow */}
          <path
            d="M29,39 L35,39 M32,35.5 L32,42.5"
            stroke="#fef08a"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          {/* Smoke puffs at base */}
          <circle cx="14" cy="52" r="5.5" fill="#e2e8f0" opacity="0.78" />
          <circle cx="22" cy="54" r="4.5" fill="#cbd5e1" opacity="0.72" />
          <circle cx="42" cy="54" r="4.5" fill="#cbd5e1" opacity="0.72" />
          <circle cx="50" cy="52" r="5.5" fill="#e2e8f0" opacity="0.78" />
          <circle cx="32" cy="55" r="5" fill="#f8fafc" opacity="0.82" />
          {/* Floating chakra sparks */}
          <circle cx="22" cy="14" r="1.4" fill="#6ee7b7" />
          <circle cx="43" cy="13" r="1.5" fill="#7dd3fc" />
        </svg>
      );

    case 'passive-medical-cleanse':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="medCleanseBg" cx="50%" cy="50%" r="65%">
              <stop offset="0%" stopColor="#065f46" />
              <stop offset="55%" stopColor="#064e3b" />
              <stop offset="100%" stopColor="#021f18" />
            </radialGradient>
            <radialGradient id="medCleanseCore" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ecfdf5" stopOpacity="0.95" />
              <stop offset="45%" stopColor="#34d399" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="medCleanseCross" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ecfdf5" />
              <stop offset="55%" stopColor="#6ee7b7" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#medCleanseBg)" />
          <circle cx="32" cy="32" r="27" fill="url(#medCleanseCore)" />
          {/* Purifying jade rings */}
          <circle
            cx="32"
            cy="32"
            r="23"
            fill="none"
            stroke="#6ee7b7"
            strokeWidth="1.6"
            strokeDasharray="6 3"
            opacity="0.85"
          />
          <circle
            cx="32"
            cy="32"
            r="17"
            fill="#022c22"
            fillOpacity="0.55"
            stroke="#a7f3d0"
            strokeWidth="1.4"
          />
          {/* Swirling medical purification petals */}
          <path
            d="M32,11 C38,17 38,24 32,27 C26,24 26,17 32,11 Z"
            fill="#34d399"
            opacity="0.45"
          />
          <path
            d="M32,53 C38,47 38,40 32,37 C26,40 26,47 32,53 Z"
            fill="#34d399"
            opacity="0.45"
          />
          <path
            d="M11,32 C17,26 24,26 27,32 C24,38 17,38 11,32 Z"
            fill="#34d399"
            opacity="0.45"
          />
          <path
            d="M53,32 C47,26 40,26 37,32 C40,38 47,38 53,32 Z"
            fill="#34d399"
            opacity="0.45"
          />
          {/* Luminous Shinobi Medical Cross emblem */}
          <path
            d="M27.5,19.5 H36.5 V27.5 H44.5 V36.5 H36.5 V44.5 H27.5 V36.5 H19.5 V27.5 H27.5 Z"
            fill="url(#medCleanseCross)"
            stroke="#064e3b"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Cleansing light sparkles */}
          <path d="M15,15 L15,21 M12,18 L18,18" stroke="#fef08a" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M49,15 L49,21 M46,18 L52,18" stroke="#a7f3d0" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M48,45 L48,51 M45,48 L51,48" stroke="#fef08a" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="15" cy="48" r="2" fill="#6ee7b7" />
        </svg>
      );

    case 'water-dragon':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="4" fill="#082f49" />
          <path
            d="M12,48 C18,32 22,18 36,16 C46,15 52,22 48,29 C44,35 34,32 32,38 C30,44 42,48 52,46"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <circle cx="42" cy="22" r="3" fill="#fef08a" />
          <path d="M10,54 Q32,46 54,54" fill="none" stroke="#bae6fd" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'shadow-clone':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="4" fill="#1f162a" />
          <g fill="#f97316" stroke="#1c1917" strokeWidth="1.8">
            <circle cx="20" cy="23" r="6" />
            <path d="M12,50 L15,31 L25,31 L28,50 Z" />
            <circle cx="44" cy="23" r="6" />
            <path d="M36,50 L39,31 L49,31 L52,50 Z" />
          </g>
          <circle cx="32" cy="26" r="7" fill="#fde047" stroke="#1c1917" strokeWidth="2" />
          <path d="M22,54 L26,34 L38,34 L42,54 Z" fill="#ea580c" stroke="#1c1917" strokeWidth="2" />
        </svg>
      );

    case 'sharingan':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="4" fill="#1a0505" />
          <circle cx="32" cy="32" r="22" fill="#dc2626" stroke="#111827" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="13" fill="none" stroke="#111827" strokeWidth="2" />
          <circle cx="32" cy="32" r="5" fill="#111827" />
          <circle cx="32" cy="19" r="3.2" fill="#111827" />
          <circle cx="21" cy="39" r="3.2" fill="#111827" />
          <circle cx="43" cy="39" r="3.2" fill="#111827" />
        </svg>
      );

    case 'sage-chakra':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="4" fill="#1a1206" />
          <circle cx="32" cy="32" r="20" fill="#f59e0b" opacity="0.28" />
          <path d="M32,12 C42,20 46,32 32,52 C18,32 22,20 32,12 Z" fill="#facc15" stroke="#78350f" strokeWidth="2" />
          <rect x="22" y="29" width="20" height="5" rx="2.5" fill="#7c2d12" />
        </svg>
      );

    case 'body-flicker':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="4" fill="#091f1a" />
          <path d="M12,24 L46,24 L38,16 M16,35 L52,35 M12,46 L42,46 L34,54" fill="none" stroke="#34d399" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'will-fire':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="4" fill="#2c0b06" />
          <path d="M32,10 C45,18 48,35 32,52 C16,35 19,18 32,10 Z" fill="#ef4444" stroke="#fde047" strokeWidth="2" />
          <path d="M32,22 C37,27 38,36 32,45 C26,36 27,27 32,22 Z" fill="#fde047" />
        </svg>
      );

    case 'mystical-palm':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="4" fill="#06281e" />
          <circle cx="32" cy="32" r="18" fill="#10b981" opacity="0.35" />
          <path d="M22,48 L22,24 Q22,19 26,19 Q29,19 29,24 L29,34 L31,16 Q34,13 36,16 L36,34 L38,19 Q41,17 43,20 L43,38 Q43,48 32,50 Z" fill="#a7f3d0" stroke="#065f46" strokeWidth="2" />
        </svg>
      );

    case 'fma-shuriken':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="fmaBg" cx="50%" cy="50%" r="65%">
              <stop offset="0%" stopColor="#7c2d12" />
              <stop offset="60%" stopColor="#1e1b2e" />
              <stop offset="100%" stopColor="#09090b" />
            </radialGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#fmaBg)" />
          <circle cx="32" cy="32" r="24" fill="none" stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="8 6" opacity="0.7" />
          <g fill="#e2e8f0" stroke="#0f172a" strokeWidth="1.8" strokeLinejoin="round">
            <path d="M32,6 L39,25 L32,30 L26,22 Z" />
            <path d="M58,32 L39,39 L34,32 L42,26 Z" />
            <path d="M32,58 L25,39 L32,34 L38,42 Z" />
            <path d="M6,32 L25,25 L30,32 L22,38 Z" />
          </g>
          <circle cx="32" cy="32" r="7" fill="#334155" stroke="#f8fafc" strokeWidth="1.8" />
          <circle cx="32" cy="32" r="3" fill="#0f172a" />
        </svg>
      );

    case 'flame-shuriken':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="flameShurikenBg" cx="50%" cy="50%" r="65%">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="45%" stopColor="#dc2626" />
              <stop offset="100%" stopColor="#2a0a04" />
            </radialGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#flameShurikenBg)" />
          {/* Outer flame aura */}
          <path
            d="M32,4 C42,14 55,22 54,36 C53,49 43,58 32,59 C20,58 10,49 10,36 C10,24 18,16 25,10 C24,16 28,18 32,4 Z"
            fill="#f97316"
            opacity="0.72"
          />
          {/* Shuriken blades */}
          <g fill="#f8fafc" stroke="#7f1d1d" strokeWidth="1.8" strokeLinejoin="round">
            <path d="M32,10 L38,26 L32,30 L27,24 Z" />
            <path d="M54,32 L38,38 L34,32 L40,27 Z" />
            <path d="M32,54 L26,38 L32,34 L37,40 Z" />
            <path d="M10,32 L26,26 L30,32 L24,37 Z" />
          </g>
          <circle cx="32" cy="32" r="5.5" fill="#fbbf24" stroke="#7f1d1d" strokeWidth="1.8" />
          <circle cx="32" cy="32" r="2.2" fill="#450a0a" />
        </svg>
      );

    case 'great-waterfall':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="gwBg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="55%" stopColor="#075985" />
              <stop offset="100%" stopColor="#082f49" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#gwBg)" />
          {/* Surging waterfall vortex */}
          <path
            d="M10,50 C14,24 24,10 38,10 C50,10 56,22 50,34 C44,44 28,42 22,52"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M18,54 C22,34 30,22 42,22 C49,22 53,28 49,36"
            fill="none"
            stroke="#bae6fd"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* White foam splash */}
          <path d="M8,54 Q22,46 34,54 T56,52" fill="none" stroke="#e0f2fe" strokeWidth="3" strokeLinecap="round" />
          <circle cx="22" cy="20" r="2.2" fill="#e0f2fe" />
          <circle cx="48" cy="44" r="2.5" fill="#7dd3fc" />
        </svg>
      );

    case 'mirror-ice':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="mirrorIceBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="55%" stopColor="#164e63" />
              <stop offset="100%" stopColor="#082f49" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#mirrorIceBg)" />
          {/* Crystalline Ice Mirrors */}
          <polygon points="10,16 24,10 26,48 12,52" fill="#7dd3fc" opacity="0.65" stroke="#e0f2fe" strokeWidth="1.4" />
          <polygon points="54,16 40,10 38,48 52,52" fill="#7dd3fc" opacity="0.65" stroke="#e0f2fe" strokeWidth="1.4" />
          <polygon points="32,8 42,20 40,52 32,58 24,52 22,20" fill="#bae6fd" stroke="#ffffff" strokeWidth="1.8" />
          <path d="M32,12 L32,54 M25,26 L39,34 M39,26 L25,34" stroke="#ffffff" strokeWidth="1.5" opacity="0.85" />
        </svg>
      );

    case 'demon-fox-chakra':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="foxChakraBg" cx="50%" cy="55%" r="55%">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="55%" stopColor="#7f1d1d" />
              <stop offset="100%" stopColor="#140407" />
            </radialGradient>
            <linearGradient id="foxFlameGrad" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#b91c1c" />
              <stop offset="60%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#fde047" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#foxChakraBg)" />
          {/* Bubbling Nine-Tails Chakra shroud */}
          <path
            d="M8,56 C4,40 12,26 16,14 C20,24 24,20 32,8 C40,20 44,24 48,14 C52,26 60,40 56,56 Z"
            fill="url(#foxFlameGrad)"
            opacity="0.92"
            stroke="#fca5a5"
            strokeWidth="1.2"
          />
          {/* Dark crimson inner beast silhouette */}
          <path
            d="M16,56 C14,42 20,30 32,26 C44,30 50,42 48,56 Z"
            fill="#450a0a"
            opacity="0.88"
          />
          {/* Glowing Nine-Tails slit eyes */}
          <path d="M20,37 L29,40 L22,43 Z" fill="#fef08a" />
          <path d="M44,37 L35,40 L42,43 Z" fill="#fef08a" />
          <line x1="24.5" y1="38" x2="24.5" y2="42.5" stroke="#7f1d1d" strokeWidth="1.6" />
          <line x1="39.5" y1="38" x2="39.5" y2="42.5" stroke="#7f1d1d" strokeWidth="1.6" />
          {/* Chakra sparks */}
          <circle cx="14" cy="18" r="2" fill="#fde047" />
          <circle cx="50" cy="18" r="2" fill="#fde047" />
          <circle cx="32" cy="16" r="1.8" fill="#fca5a5" />
        </svg>
      );

    case 'taijutsu-punch':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="taijutsuPunchBg" cx="50%" cy="50%" r="65%">
              <stop offset="0%" stopColor="#e0f2fe" />
              <stop offset="45%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#0f172a" />
            </radialGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#taijutsuPunchBg)" />
          {/* Gentle Fist Byakugan chakra shockwave rings */}
          <circle cx="32" cy="32" r="23" fill="none" stroke="#bae6fd" strokeWidth="1.6" strokeDasharray="5 4" opacity="0.75" />
          <circle cx="32" cy="32" r="15" fill="#38bdf8" opacity="0.28" />
          {/* Striking palm / fist with chakra aura */}
          <path
            d="M18,44 L18,28 Q18,23 23,23 Q26,23 26,27 L26,21 Q26,16 30,16 Q33,16 33,21 L33,19 Q33,14 37,14 Q41,14 41,20 L41,24 Q45,23 46,28 L46,40 Q46,50 32,52 Q21,52 18,44 Z"
            fill="#f5d0b5"
            stroke="#1e293b"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Byakugan impact burst */}
          <path d="M12,14 L21,21 M52,14 L43,21 M10,34 L17,34 M54,34 L47,34" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 'taijutsu-line':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="taijutsuLineBg" cx="50%" cy="50%" r="65%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="45%" stopColor="#b45309" />
              <stop offset="100%" stopColor="#1c1917" />
            </radialGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#taijutsuLineBg)" />
          {/* Beast-fang whirlwind slash lines */}
          <path d="M10,44 Q24,18 54,14" fill="none" stroke="#fef9c3" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M8,32 Q26,28 56,28" fill="none" stroke="#fb923c" strokeWidth="4" strokeLinecap="round" />
          <path d="M10,20 Q28,44 54,50" fill="none" stroke="#fef9c3" strokeWidth="3.5" strokeLinecap="round" />
          {/* Three beast claw fangs sweeping front row */}
          <polygon points="16,14 26,26 18,29" fill="#f8fafc" stroke="#451a03" strokeWidth="1.6" />
          <polygon points="30,10 40,24 30,27" fill="#f8fafc" stroke="#451a03" strokeWidth="1.6" />
          <polygon points="44,14 54,28 44,30" fill="#f8fafc" stroke="#451a03" strokeWidth="1.6" />
        </svg>
      );

    case 'wind-cut':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="windCutBg" cx="50%" cy="50%" r="65%">
              <stop offset="0%" stopColor="#ccfbf1" />
              <stop offset="45%" stopColor="#0f766e" />
              <stop offset="100%" stopColor="#0f172a" />
            </radialGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#windCutBg)" />
          {/* Giant folding iron fan silhouette */}
          <path
            d="M32,52 L10,24 Q32,8 54,24 Z"
            fill="#f5f5f4"
            stroke="#334155"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="24" r="3" fill="#9333ea" />
          <circle cx="32" cy="20" r="3" fill="#9333ea" />
          <circle cx="40" cy="24" r="3" fill="#9333ea" />
          {/* Razor wind gale crescents */}
          <path d="M8,36 Q26,22 54,12" fill="none" stroke="#a7f3d0" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M12,48 Q34,38 56,28" fill="none" stroke="#5eead4" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );

    case 'gentle-fist':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="gentleFistBg" cx="50%" cy="50%" r="65%">
              <stop offset="0%" stopColor="#f3e8ff" />
              <stop offset="45%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#1e1b4b" />
            </radialGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#gentleFistBg)" />
          {/* Chakra aura waves */}
          <circle cx="32" cy="32" r="22" fill="none" stroke="#c4b5fd" strokeWidth="1.6" strokeDasharray="4 4" opacity="0.8" />
          <circle cx="32" cy="32" r="14" fill="#a78bfa" opacity="0.3" />
          {/* Gentle Fist twin-lion / open palm chakra strike */}
          <path
            d="M20,46 L20,26 Q20,21 24,21 Q27,21 27,26 L27,19 Q27,14 31,14 Q34,14 34,19 L34,18 Q34,13 38,13 Q41,13 41,19 L41,24 Q45,23 46,28 L46,42 Q46,51 33,53 Q22,53 20,46 Z"
            fill="#fae8ff"
            stroke="#312e81"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="33" cy="37" r="4.5" fill="#818cf8" opacity="0.75" />
          <path d="M12,18 L20,23 M52,18 L44,23" stroke="#e0e7ff" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'taijutsu-power-kick':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="powerKickBg" cx="50%" cy="50%" r="65%">
              <stop offset="0%" stopColor="#bbf7d0" />
              <stop offset="48%" stopColor="#15803d" />
              <stop offset="100%" stopColor="#052e16" />
            </radialGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#powerKickBg)" />
          {/* Dynamic speed arcs */}
          <path d="M10,48 Q26,28 50,16" fill="none" stroke="#fde047" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M14,54 Q32,38 54,26" fill="none" stroke="#86efac" strokeWidth="2.8" strokeLinecap="round" />
          {/* Flying kick leg & orange leg warmer + shinobi sandal */}
          <path d="M12,48 L34,26 L42,33 L20,54 Z" fill="#166534" stroke="#052e16" strokeWidth="1.8" />
          <path d="M28,32 L38,22 L46,29 L36,39 Z" fill="#ea580c" stroke="#431407" strokeWidth="1.8" />
          <path d="M38,22 L50,14 L54,22 L43,29 Z" fill="#1e293b" stroke="#09090b" strokeWidth="1.8" />
          {/* Impact star */}
          <polygon points="50,10 53,16 59,16 54,20 56,26 50,22 44,26 46,20 41,16 47,16" fill="#fef08a" opacity="0.9" />
        </svg>
      );

    case 'puppet-strike':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="puppetStrikeBg" cx="50%" cy="50%" r="65%">
              <stop offset="0%" stopColor="#e9d5ff" />
              <stop offset="48%" stopColor="#6b21a8" />
              <stop offset="100%" stopColor="#09090b" />
            </radialGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#puppetStrikeBg)" />
          {/* Chakra puppet strings */}
          <path d="M16,6 L24,24 M32,4 L32,20 M48,6 L40,24" stroke="#38bdf8" strokeWidth="1.8" opacity="0.85" />
          {/* Karasu-style mechanical puppet head & blades */}
          <ellipse cx="32" cy="34" rx="14" ry="15" fill="#d6b38a" stroke="#27272a" strokeWidth="2" />
          <circle cx="26" cy="31" r="3" fill="#18181b" />
          <circle cx="38" cy="31" r="3" fill="#18181b" />
          <circle cx="26" cy="31" r="1.2" fill="#facc15" />
          <circle cx="38" cy="31" r="1.2" fill="#facc15" />
          <path d="M22,42 L42,42" stroke="#7c2d12" strokeWidth="2" />
          <path d="M26,39 L26,45 M32,39 L32,45 M38,39 L38,45" stroke="#27272a" strokeWidth="1.4" />
          {/* Crossed puppet daggers */}
          <path d="M10,50 L24,38 M54,50 L40,38" stroke="#e2e8f0" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'sand-storm':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="sandStormBg" cx="50%" cy="50%" r="65%">
              <stop offset="0%" stopColor="#fef3c7" />
              <stop offset="48%" stopColor="#b45309" />
              <stop offset="100%" stopColor="#291505" />
            </radialGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#sandStormBg)" />
          {/* Swirling desert sand vortex */}
          <path
            d="M10,48 C10,28 24,14 40,16 C52,18 56,28 48,36 C40,44 24,42 22,32 C20,25 30,22 36,27"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <path
            d="M14,52 Q34,46 54,50"
            fill="none"
            stroke="#fde68a"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Floating sand grains & shield core */}
          <circle cx="18" cy="18" r="2.2" fill="#fef08a" />
          <circle cx="50" cy="14" r="2" fill="#fcd34d" />
          <circle cx="48" cy="46" r="2.4" fill="#fde68a" />
          <circle cx="14" cy="34" r="1.8" fill="#fef3c7" />
        </svg>
      );

    case 'sound-pierce':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="soundPierceBg" cx="50%" cy="50%" r="65%">
              <stop offset="0%" stopColor="#ddd6fe" />
              <stop offset="48%" stopColor="#4c1d95" />
              <stop offset="100%" stopColor="#09090b" />
            </radialGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#soundPierceBg)" />
          {/* Sonic shockwave rings */}
          <circle cx="32" cy="32" r="24" fill="none" stroke="#a78bfa" strokeWidth="1.6" strokeDasharray="5 4" />
          <circle cx="32" cy="32" r="16" fill="none" stroke="#c4b5fd" strokeWidth="2.2" />
          <circle cx="32" cy="32" r="9" fill="#f472b6" opacity="0.45" />
          {/* Piercing sound wave spear */}
          <path d="M10,32 Q22,18 32,32 T54,32" fill="none" stroke="#f8fafc" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M14,22 Q28,36 42,22" fill="none" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
          <path d="M14,42 Q28,28 42,42" fill="none" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" opacity="0.8" />
          {/* Perforated Melody Arm core */}
          <rect x="25" y="25" width="14" height="14" rx="3" fill="#94a3b8" stroke="#1e293b" strokeWidth="1.8" />
          <circle cx="29" cy="29" r="1.4" fill="#0f172a" />
          <circle cx="35" cy="29" r="1.4" fill="#0f172a" />
          <circle cx="29" cy="35" r="1.4" fill="#0f172a" />
          <circle cx="35" cy="35" r="1.4" fill="#0f172a" />
        </svg>
      );

    case 'sound-wave':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="soundWaveBg" cx="50%" cy="50%" r="65%">
              <stop offset="0%" stopColor="#bae6fd" />
              <stop offset="48%" stopColor="#1e3a8a" />
              <stop offset="100%" stopColor="#09090b" />
            </radialGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#soundWaveBg)" />
          {/* Supersonic air pressure blast arcs */}
          <path d="M18,16 Q32,10 46,16" fill="none" stroke="#e0f2fe" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M12,26 Q32,16 52,26" fill="none" stroke="#7dd3fc" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M10,38 Q32,26 54,38" fill="none" stroke="#38bdf8" strokeWidth="3.6" strokeLinecap="round" />
          <path d="M14,49 Q32,38 50,49" fill="none" stroke="#93c5fd" strokeWidth="2.8" strokeLinecap="round" />
          {/* Palm air-vent nozzle core */}
          <circle cx="32" cy="34" r="9" fill="#cbd5e1" stroke="#0f172a" strokeWidth="2" />
          <circle cx="32" cy="34" r="4.2" fill="#0f172a" />
          <circle cx="32" cy="34" r="2" fill="#38bdf8" />
        </svg>
      );

    case 'sound-attack':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="soundAttackBg" cx="50%" cy="50%" r="65%">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="48%" stopColor="#581c87" />
              <stop offset="100%" stopColor="#09090b" />
            </radialGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#soundAttackBg)" />
          {/* Sonic bell vibration rings */}
          <circle cx="32" cy="34" r="22" fill="none" stroke="#facc15" strokeWidth="1.5" strokeDasharray="5 4" opacity="0.8" />
          <circle cx="32" cy="34" r="14" fill="none" stroke="#e9d5ff" strokeWidth="1.8" opacity="0.75" />
          {/* Crossed senbon needles & golden sound bell */}
          <line x1="12" y1="50" x2="50" y2="12" stroke="#f8fafc" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="18" y1="54" x2="54" y2="20" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" />
          <circle cx="32" cy="34" r="7.5" fill="#eab308" stroke="#422006" strokeWidth="2" />
          <line x1="27" y1="36" x2="37" y2="36" stroke="#422006" strokeWidth="2" strokeLinecap="round" />
          <circle cx="32" cy="38" r="1.6" fill="#422006" />
        </svg>
      );

    case 'chakra-kunai':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="chakraKunaiBg" cx="50%" cy="50%" r="65%">
              <stop offset="0%" stopColor="#a7f3d0" />
              <stop offset="48%" stopColor="#0f766e" />
              <stop offset="100%" stopColor="#09090b" />
            </radialGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#chakraKunaiBg)" />
          {/* Medical chakra blade aura */}
          <path d="M52,12 L34,40 L24,30 Z" fill="#34d399" opacity="0.4" />
          {/* Kunai blade & handle */}
          <polygon points="50,14 34,36 28,30" fill="#e2e8f0" stroke="#064e3b" strokeWidth="1.8" strokeLinejoin="round" />
          <line x1="31" y1="33" x2="19" y2="45" stroke="#1e293b" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="15" cy="49" r="4.5" fill="none" stroke="#94a3b8" strokeWidth="2.4" />
          {/* Glowing Chakra scalpel edge */}
          <path d="M26,28 L52,12 L36,38" fill="none" stroke="#5eead4" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'cursed-sand':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="cursedSandBg" cx="50%" cy="50%" r="65%">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="48%" stopColor="#78350f" />
              <stop offset="100%" stopColor="#140c06" />
            </radialGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#cursedSandBg)" />
          {/* Cursed Shukaku sand carapace & swirling cursed-seal veins */}
          <path
            d="M14,54 C12,38 18,22 30,14 C42,8 52,18 50,32 C48,44 38,52 24,54 Z"
            fill="#d6b37c"
            stroke="#291505"
            strokeWidth="2.2"
          />
          {/* Dark purple/navy Shukaku cursed markings */}
          <path
            d="M22,46 C24,34 30,24 42,20 M28,48 C34,40 40,34 46,32 M20,34 C28,32 34,26 36,16"
            fill="none"
            stroke="#1e1b4b"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          {/* Glowing Shukaku eye */}
          <ellipse cx="34" cy="30" rx="6.5" ry="5" fill="#fde047" stroke="#18181b" strokeWidth="1.6" />
          <polygon points="34,26 37,30 34,34 31,30" fill="#18181b" />
          {/* Swirling sand shards */}
          <circle cx="14" cy="20" r="2.3" fill="#fde68a" />
          <circle cx="52" cy="16" r="2.2" fill="#f59e0b" />
          <circle cx="50" cy="48" r="2.5" fill="#fde68a" />
        </svg>
      );

    case 'great-cursed-sand':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="greatCursedSandBg" cx="50%" cy="50%" r="68%">
              <stop offset="0%" stopColor="#d97706" />
              <stop offset="48%" stopColor="#451a03" />
              <stop offset="100%" stopColor="#090510" />
            </radialGradient>
            <radialGradient id="greatCursedSandShield" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.1" />
              <stop offset="68%" stopColor="#6366f1" stopOpacity="0.35" />
              <stop offset="92%" stopColor="#38bdf8" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="greatCursedSandBody" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="50%" stopColor="#d6a55c" />
              <stop offset="100%" stopColor="#7c4a15" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#greatCursedSandBg)" />
          {/* Glowing Ninjutsu Barrier Halo */}
          <circle cx="32" cy="32" r="28" fill="url(#greatCursedSandShield)" />
          <circle
            cx="32"
            cy="32"
            r="24.5"
            fill="none"
            stroke="#7dd3fc"
            strokeWidth="1.6"
            strokeDasharray="7 3"
            opacity="0.85"
          />
          {/* Swirling Golden/Cursed Shukaku Sand Vortex */}
          <path
            d="M11,52 C8,34 16,15 32,10 C47,6 56,19 53,35 C50,49 38,56 22,55 C16,55 13,54 11,52 Z"
            fill="url(#greatCursedSandBody)"
            stroke="#1e1b4b"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Intense Shukaku Cursed Seal Markings */}
          <path
            d="M18,46 C20,33 27,22 41,17 M24,50 C31,41 39,34 48,31 M16,32 C25,29 32,23 35,12 M34,51 C41,47 46,42 50,36"
            fill="none"
            stroke="#1e1b4b"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          {/* Piercing Awakened Shukaku Eye */}
          <ellipse cx="32" cy="31" rx="8.5" ry="6.2" fill="#fde047" stroke="#0f172a" strokeWidth="1.8" />
          <polygon points="32,25.6 35.8,31 32,36.4 28.2,31" fill="#0f172a" />
          <circle cx="32" cy="31" r="1.4" fill="#ef4444" />
          {/* Floating Sand Shards & Ninjutsu Shield Sparks */}
          <circle cx="12" cy="17" r="2.2" fill="#7dd3fc" />
          <circle cx="53" cy="16" r="2.1" fill="#fde047" />
          <circle cx="52" cy="50" r="2.3" fill="#7dd3fc" />
          <circle cx="13" cy="50" r="2" fill="#f59e0b" />
        </svg>
      );

    case 'lose-control':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="loseControlBg" cx="50%" cy="50%" r="65%">
              <stop offset="0%" stopColor="#a855f7" />
              <stop offset="50%" stopColor="#4c1d95" />
              <stop offset="100%" stopColor="#09050f" />
            </radialGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#loseControlBg)" />
          {/* Dark cursed chakra flames rising around */}
          <path
            d="M12,52 C8,38 14,22 24,14 C22,24 25,28 32,20 C39,28 42,24 40,14 C50,22 56,38 52,52 C44,58 20,58 12,52 Z"
            fill="#1e1b4b"
            stroke="#c084fc"
            strokeWidth="1.6"
            opacity="0.88"
          />
          {/* Crimson Sharingan core + Curse Mark 3-tomoe swirl */}
          <circle cx="32" cy="34" r="14" fill="#991b1b" stroke="#09090b" strokeWidth="2.2" />
          <circle cx="32" cy="34" r="5" fill="#09090b" />
          <circle cx="32" cy="24" r="3.2" fill="#09090b" />
          <circle cx="23.5" cy="39" r="3.2" fill="#09090b" />
          <circle cx="40.5" cy="39" r="3.2" fill="#09090b" />
          {/* Spreading curse mark veins */}
          <path
            d="M18,22 Q24,26 24,30 M46,22 Q40,26 40,30 M14,42 Q22,42 25,46 M50,42 Q42,42 39,46"
            fill="none"
            stroke="#e9d5ff"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'flame-goemon':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="flameGoemonBg" cx="50%" cy="55%" r="65%">
              <stop offset="0%" stopColor="#9a3412" />
              <stop offset="58%" stopColor="#450a0a" />
              <stop offset="100%" stopColor="#140705" />
            </radialGradient>
            <linearGradient id="flameGoemonFire" x1="50%" y1="100%" x2="50%" y2="0%">
              <stop offset="0%" stopColor="#dc2626" />
              <stop offset="52%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#fef08a" />
            </linearGradient>
            <linearGradient id="flameGoemonOil" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="55%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#78350f" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#flameGoemonBg)" />
          {/* Roaring fire torrent */}
          <path
            d="M8,54 C6,36 16,22 25,11 C24,20 27,23 32,9 C37,22 41,20 40,12 C51,22 58,36 56,54 C46,60 18,60 8,54 Z"
            fill="url(#flameGoemonFire)"
            stroke="#fed7aa"
            strokeWidth="1.2"
          />
          {/* Molten toad-oil wave cresting through the inferno */}
          <path
            d="M12,48 C18,38 26,44 32,33 C38,43 46,37 52,48 C44,55 20,55 12,48 Z"
            fill="url(#flameGoemonOil)"
            stroke="#fef9c3"
            strokeWidth="1.3"
          />
          {/* Inner incandescent blaze core + oil sparks */}
          <path
            d="M23,46 C23,36 28,28 32,21 C36,28 41,36 41,46 C36,50 28,50 23,46 Z"
            fill="#fef08a"
            opacity="0.88"
          />
          <circle cx="17" cy="24" r="2.2" fill="#fde047" />
          <circle cx="48" cy="22" r="2" fill="#fb923c" />
          <circle cx="32" cy="14" r="1.8" fill="#ffffff" />
        </svg>
      );

    case 'snake-curse-seal':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="snakeCurseSealBg" cx="50%" cy="50%" r="65%">
              <stop offset="0%" stopColor="#581c87" />
              <stop offset="58%" stopColor="#1e1b4b" />
              <stop offset="100%" stopColor="#09040e" />
            </radialGradient>
            <linearGradient id="snakeCurseSealSerpent" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e9d5ff" />
              <stop offset="50%" stopColor="#a855f7" />
              <stop offset="100%" stopColor="#3b0764" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#snakeCurseSealBg)" />
          {/* Forbidden curse-seal outer ring */}
          <circle
            cx="32"
            cy="32"
            r="24"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="1.5"
            strokeDasharray="4 3"
            opacity="0.85"
          />
          {/* Coiled dark serpent silhouette */}
          <path
            d="M15,47 C11,36 17,22 28,17 C39,12 52,18 52,30 C52,41 42,48 31,47 C22,46 18,38 22,30 C25,24 34,23 39,28"
            fill="none"
            stroke="url(#snakeCurseSealSerpent)"
            strokeWidth="5.2"
            strokeLinecap="round"
          />
          {/* Serpent fanged head */}
          <polygon points="39,23 47,29 38,33" fill="#c084fc" stroke="#09090b" strokeWidth="1.2" />
          <circle cx="42" cy="27.5" r="1.4" fill="#fde047" />
          {/* Glowing amber curse-seal spiral core */}
          <circle cx="32" cy="34" r="7.5" fill="#09090b" stroke="#fb923c" strokeWidth="1.6" />
          <path
            d="M32,30 C35,30 36.5,33 34.5,35.5 C32.5,38 29,37 29,34 C29,31.8 31.2,31.2 32.5,32.5"
            fill="none"
            stroke="#fdba74"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'edo-seal':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="edoSealBg" cx="50%" cy="48%" r="68%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="52%" stopColor="#064e3b" />
              <stop offset="100%" stopColor="#051410" />
            </radialGradient>
            <linearGradient id="edoSealTorii" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="100%" stopColor="#7f1d1d" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#edoSealBg)" />
          {/* Reanimated emerald chakra aura ring */}
          <circle
            cx="32"
            cy="32"
            r="24"
            fill="none"
            stroke="#6ee7b7"
            strokeWidth="1.6"
            strokeDasharray="5 3"
            opacity="0.85"
          />
          {/* Crimson Deity Gate (Torii) sealing emblem */}
          <path
            d="M12,21 Q32,16 52,21 L50,26 Q32,22 14,26 Z"
            fill="url(#edoSealTorii)"
            stroke="#fecaca"
            strokeWidth="1.1"
          />
          <rect x="17" y="29" width="30" height="4" rx="1" fill="#b91c1c" stroke="#fecaca" strokeWidth="0.9" />
          <rect x="20" y="24" width="5" height="27" rx="1" fill="url(#edoSealTorii)" stroke="#450a0a" strokeWidth="1" />
          <rect x="39" y="24" width="5" height="27" rx="1" fill="url(#edoSealTorii)" stroke="#450a0a" strokeWidth="1" />
          {/* Wood-style sealing talisman core */}
          <polygon
            points="32,27 36,36 32,45 28,36"
            fill="#a7f3d0"
            stroke="#064e3b"
            strokeWidth="1.3"
          />
          {/* Edo ash embers */}
          <circle cx="15" cy="14" r="1.6" fill="#d1fae5" opacity="0.85" />
          <circle cx="50" cy="46" r="1.8" fill="#6ee7b7" opacity="0.85" />
          <circle cx="48" cy="15" r="1.4" fill="#a7f3d0" opacity="0.8" />
        </svg>
      );

    case 'kakashi-chidori':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="kakashiChidoriBg" cx="50%" cy="50%" r="68%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="48%" stopColor="#1e3a8a" />
              <stop offset="100%" stopColor="#050816" />
            </radialGradient>
            <radialGradient id="kakashiChidoriCore" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="48%" stopColor="#bae6fd" />
              <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#kakashiChidoriBg)" />
          {/* Crackling Chidori outer aura */}
          <circle cx="32" cy="34" r="24" fill="url(#kakashiChidoriCore)" opacity="0.85" />
          {/* Jagged thousand-birds lightning arcs */}
          <path
            d="M8,22 L19,26 L15,33 L28,34 M56,20 L45,27 L49,33 L36,34 M12,50 L23,41 L20,47 L31,38 M52,50 L41,41 L44,47 L34,38"
            fill="none"
            stroke="#7dd3fc"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M20,10 L27,22 L23,24 L32,33 L41,22 L37,20 L46,10"
            fill="none"
            stroke="#e0f2fe"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Focused lightning spear core */}
          <polygon
            points="32,16 38,29 50,34 38,39 32,52 26,39 14,34 26,29"
            fill="#e0f2fe"
            stroke="#38bdf8"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="34" r="6.5" fill="#ffffff" />
          {/* Subtle crimson Sharingan accent above the lightning surge */}
          <circle cx="32" cy="12" r="4.8" fill="#dc2626" stroke="#09090b" strokeWidth="1.2" />
          <circle cx="32" cy="12" r="1.6" fill="#09090b" />
        </svg>
      );

    case 'chidori-2':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="chidori2Bg" cx="50%" cy="46%" r="72%">
              <stop offset="0%" stopColor="#67e8f9" />
              <stop offset="35%" stopColor="#1d4ed8" />
              <stop offset="72%" stopColor="#1e1b4b" />
              <stop offset="100%" stopColor="#030712" />
            </radialGradient>
            <radialGradient id="chidori2Core" cx="50%" cy="54%" r="50%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="45%" stopColor="#a5f3fc" />
              <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="chidori2Blade" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="50%" stopColor="#7dd3fc" />
              <stop offset="100%" stopColor="#38bdf8" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#chidori2Bg)" />
          {/* Surging line-wide electric shockwave */}
          <ellipse cx="32" cy="36" rx="28" ry="18" fill="url(#chidori2Core)" opacity="0.88" />
          {/* Twin cross-sweeping Raikiri lightning bolts */}
          <path
            d="M4,34 L16,27 L13,35 L27,32 L21,42 L35,36 L44,44 L48,34 L60,30"
            fill="none"
            stroke="#bae6fd"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M7,18 L19,24 L16,16 L29,29 M57,18 L45,25 L48,17 L35,29 M10,54 L22,44 L19,51 L31,40 M54,54 L42,44 L45,51 L33,40"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Piercing Chidori II lightning spearhead */}
          <polygon
            points="32,18 39,30 56,36 39,42 32,56 25,42 8,36 25,30"
            fill="url(#chidori2Blade)"
            stroke="#e0f2fe"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="36" r="7.5" fill="#ffffff" />
          {/* Awakened crimson Sharingan crest with 3 tomoe */}
          <circle cx="32" cy="12" r="6.2" fill="#dc2626" stroke="#09090b" strokeWidth="1.3" />
          <circle cx="32" cy="12" r="3.6" fill="none" stroke="#09090b" strokeWidth="0.9" />
          <circle cx="32" cy="12" r="1.7" fill="#09090b" />
          <circle cx="32" cy="8.4" r="1.1" fill="#09090b" />
          <circle cx="28.9" cy="13.8" r="1.1" fill="#09090b" />
          <circle cx="35.1" cy="13.8" r="1.1" fill="#09090b" />
          {/* Crackling gold-white sparks */}
          <circle cx="13" cy="24" r="1.4" fill="#fef08a" />
          <circle cx="51" cy="23" r="1.5" fill="#fef08a" />
          <circle cx="15" cy="48" r="1.3" fill="#e0f2fe" />
          <circle cx="49" cy="48" r="1.4" fill="#fef08a" />
        </svg>
      );

    case 'shuriken-attack':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="shurikenAttackBg" cx="50%" cy="48%" r="68%">
              <stop offset="0%" stopColor="#4ade80" />
              <stop offset="48%" stopColor="#166534" />
              <stop offset="100%" stopColor="#071a10" />
            </radialGradient>
            <linearGradient id="shurikenSteel" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f8fafc" />
              <stop offset="50%" stopColor="#94a3b8" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#shurikenAttackBg)" />
          {/* Sweeping chakra wind trails */}
          <path
            d="M8,48 Q26,40 44,18 M12,56 Q34,48 54,28 M10,28 Q26,20 40,10"
            fill="none"
            stroke="#bbf7d0"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.7"
          />
          {/* Secondary flying shuriken (top-left) */}
          <g transform="translate(17 17) rotate(22)">
            <polygon
              points="0,-9 2.6,-2.6 9,0 2.6,2.6 0,9 -2.6,2.6 -9,0 -2.6,-2.6"
              fill="#cbd5e1"
              stroke="#0f172a"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <circle cx="0" cy="0" r="2.1" fill="#071a10" stroke="#475569" strokeWidth="0.9" />
          </g>
          {/* Secondary flying shuriken (bottom-right) */}
          <g transform="translate(49 48) rotate(-18)">
            <polygon
              points="0,-8.5 2.4,-2.4 8.5,0 2.4,2.4 0,8.5 -2.4,2.4 -8.5,0 -2.4,-2.4"
              fill="#cbd5e1"
              stroke="#0f172a"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <circle cx="0" cy="0" r="1.9" fill="#071a10" stroke="#475569" strokeWidth="0.9" />
          </g>
          {/* Primary foreground 4-point steel shuriken */}
          <g transform="translate(33 33) rotate(12)">
            <polygon
              points="0,-20 5.5,-5.5 20,0 5.5,5.5 0,20 -5.5,5.5 -20,0 -5.5,-5.5"
              fill="url(#shurikenSteel)"
              stroke="#0f172a"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <circle cx="0" cy="0" r="4.6" fill="#071a10" stroke="#e2e8f0" strokeWidth="1.6" />
          </g>
        </svg>
      );

    case 'reaper-seal':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="reaperSealBg" cx="50%" cy="46%" r="68%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="48%" stopColor="#1e1b4b" />
              <stop offset="100%" stopColor="#070510" />
            </radialGradient>
            <linearGradient id="reaperBlade" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#94a3b8" />
              <stop offset="50%" stopColor="#f8fafc" />
              <stop offset="100%" stopColor="#cbd5e1" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#reaperSealBg)" />
          {/* Ethereal spirit sealing ring */}
          <circle
            cx="32"
            cy="32"
            r="25"
            fill="none"
            stroke="#fb923c"
            strokeWidth="1.5"
            strokeDasharray="4 3"
            opacity="0.85"
          />
          <circle cx="32" cy="30" r="18" fill="#67e8f9" opacity="0.16" />
          {/* Reaper Death God horns */}
          <path
            d="M21,21 C16,15 16,9 21,6 C20,11 22,15 26,18 Z"
            fill="#991b1b"
            stroke="#fecaca"
            strokeWidth="1"
          />
          <path
            d="M43,21 C48,15 48,9 43,6 C44,11 42,15 38,18 Z"
            fill="#991b1b"
            stroke="#fecaca"
            strokeWidth="1"
          />
          {/* Spectral Shinigami hood & pale visage */}
          <path
            d="M15,44 C13,26 20,16 32,16 C44,16 51,26 49,44 L44,50 L20,50 Z"
            fill="#e2e8f0"
            stroke="#0f172a"
            strokeWidth="1.6"
          />
          <path
            d="M21,25 C21,19 43,19 43,25 L41,38 C39,43 35,45 32,45 C29,45 25,43 23,38 Z"
            fill="#cbd5e1"
            stroke="#1e1b4b"
            strokeWidth="1.3"
          />
          {/* Hollow glowing Reaper eyes */}
          <polygon points="24,28 30,30 25,33" fill="#09090b" />
          <polygon points="40,28 34,30 39,33" fill="#09090b" />
          <circle cx="27" cy="30.4" r="1.1" fill="#fde047" />
          <circle cx="37" cy="30.4" r="1.1" fill="#fde047" />
          {/* Tanto blade clenched across jaw */}
          <rect x="11" y="36.5" width="11" height="4" rx="1" fill="#1e293b" stroke="#94a3b8" strokeWidth="0.9" />
          <polygon points="22,36 53,37.5 47,41 22,40.5" fill="url(#reaperBlade)" stroke="#0f172a" strokeWidth="1.2" />
          {/* Glowing Reaper Seal spiral at base */}
          <circle cx="32" cy="52" r="6" fill="#09090b" stroke="#fb923c" strokeWidth="1.5" />
          <path
            d="M32,49 C34.5,49 35.5,51.5 34,53.3 C32.5,55 29.8,54.2 29.8,52 C29.8,50.5 31.3,50 32.3,51"
            fill="none"
            stroke="#fdba74"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'ninjutsu-flame':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="ninjutsuFlameBg" cx="50%" cy="54%" r="65%">
              <stop offset="0%" stopColor="#dc2626" />
              <stop offset="45%" stopColor="#450a0a" />
              <stop offset="100%" stopColor="#09030a" />
            </radialGradient>
            <linearGradient id="darkAmaterasu" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#09090b" />
              <stop offset="55%" stopColor="#18181b" />
              <stop offset="100%" stopColor="#7f1d1d" />
            </linearGradient>
            <linearGradient id="crimsonAura" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#991b1b" />
              <stop offset="55%" stopColor="#ef4444" />
              <stop offset="100%" stopColor="#fbbf24" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#ninjutsuFlameBg)" />
          {/* Crimson Mangekyou halo behind flames */}
          <circle cx="32" cy="34" r="22" fill="none" stroke="#ef4444" strokeWidth="1.4" opacity="0.55" />
          {/* Outer crimson-gold flame silhouette */}
          <path
            d="M32,7 C39,17 48,22 49,35 C50,47 42,56 32,57 C22,56 14,47 15,35 C16,24 23,19 26,12 C27,17 29,19 31,18 C30,13 31,9 32,7 Z"
            fill="url(#crimsonAura)"
            opacity="0.95"
          />
          {/* Core pitch-black Amaterasu flames */}
          <path
            d="M32,14 C37,22 44,27 44,37 C44,46 39,53 32,54 C25,53 20,46 20,37 C20,29 25,24 27,18 C28,23 30,24 31,23 C31,19 31,16 32,14 Z"
            fill="url(#darkAmaterasu)"
            stroke="#fca5a5"
            strokeWidth="1.2"
          />
          {/* Inner glowing Sharingan ember eye */}
          <circle cx="32" cy="39" r="7.2" fill="#991b1b" stroke="#fecaca" strokeWidth="1.1" />
          <path
            d="M32,32.5 C34.8,35.2 34.8,37.8 32,39 C35.5,39.4 37.2,41.6 35.8,44.2 C33.5,43.1 32.3,41.3 32,39 C29.8,41.8 27.2,42 26.2,39.5 C27.8,38.4 30,38.4 32,39 C29.2,36.8 29.2,34.4 32,32.5 Z"
            fill="#09090b"
          />
          <circle cx="32" cy="39" r="2" fill="#ef4444" />
          {/* Floating dark sparks */}
          <circle cx="15" cy="18" r="1.6" fill="#f87171" />
          <circle cx="49" cy="16" r="1.8" fill="#fbbf24" />
          <circle cx="52" cy="28" r="1.2" fill="#ef4444" />
          <circle cx="12" cy="31" r="1.3" fill="#fca5a5" />
        </svg>
      );

    case 'shark-bullet':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="sharkBulletBg" cx="50%" cy="48%" r="68%">
              <stop offset="0%" stopColor="#0284c7" />
              <stop offset="52%" stopColor="#0c4a6e" />
              <stop offset="100%" stopColor="#041524" />
            </radialGradient>
            <linearGradient id="waterSharkBody" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e0f2fe" />
              <stop offset="42%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#0369a1" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#sharkBulletBg)" />
          {/* Swirling Suiton water vortex */}
          <path
            d="M8,49 C17,42 29,43 40,48 C48,51 54,48 58,42"
            fill="none"
            stroke="#7dd3fc"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path
            d="M6,38 C13,31 21,31 29,34"
            fill="none"
            stroke="#bae6fd"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity="0.65"
          />
          {/* Water shark dorsal fin & lunging body */}
          <path
            d="M27,22 L33,9 C37,13 38,18 37,23 Z"
            fill="#7dd3fc"
            stroke="#082f49"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <path
            d="M9,46 C15,30 27,20 44,19 C50,19 55,21 57,26 C53,27 49,28 45,30 C49,31 53,33 55,36 C48,39 39,40 31,42 C23,44 16,49 12,54 C11,51 9,49 9,46 Z"
            fill="url(#waterSharkBody)"
            stroke="#082f49"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Sharp white water-foam fangs */}
          <polygon points="44,29 47,27 48,30.5" fill="#f8fafc" />
          <polygon points="48,29.5 51,27.5 52,31" fill="#f8fafc" />
          <polygon points="46,32 49,34.5 50,31.5" fill="#f8fafc" />
          {/* Fierce glowing shark eye & gill slits */}
          <polygon points="40,24 46,23 44,26.5" fill="#082f49" />
          <circle cx="43.2" cy="24.4" r="1.2" fill="#fde047" />
          <path d="M31,27 L29,33 M34,27 L32,33 M37,27.5 L35,33" stroke="#0c4a6e" strokeWidth="1.2" strokeLinecap="round" />
          {/* Ocean spray droplets */}
          <circle cx="52" cy="14" r="2" fill="#e0f2fe" opacity="0.9" />
          <circle cx="17" cy="18" r="1.6" fill="#7dd3fc" opacity="0.85" />
          <circle cx="54" cy="48" r="1.8" fill="#bae6fd" opacity="0.85" />
        </svg>
      );

    case 'strong-fist':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="strongFistBg" cx="50%" cy="46%" r="68%">
              <stop offset="0%" stopColor="#16a34a" />
              <stop offset="52%" stopColor="#14532d" />
              <stop offset="100%" stopColor="#052e16" />
            </radialGradient>
            <radialGradient id="strongFistShock" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fef08a" stopOpacity="0.95" />
              <stop offset="45%" stopColor="#4ade80" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#16a34a" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="strongFistSkin" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="45%" stopColor="#f5b98c" />
              <stop offset="100%" stopColor="#c27849" />
            </linearGradient>
            <linearGradient id="strongFistWrap" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f8fafc" />
              <stop offset="100%" stopColor="#cbd5e1" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#strongFistBg)" />
          {/* Eight Gates emerald-gold kinetic shockwave */}
          <circle cx="33" cy="31" r="24" fill="url(#strongFistShock)" />
          <circle
            cx="33"
            cy="31"
            r="22"
            fill="none"
            stroke="#86efac"
            strokeWidth="1.8"
            strokeDasharray="6 4"
            opacity="0.85"
          />
          {/* Speed lines radiating from impact */}
          <path
            d="M8,16 L18,22 M56,14 L46,21 M56,42 L47,38 M10,48 L19,42 M32,6 L32,14"
            stroke="#fde047"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.85"
          />
          {/* Bandaged forearm entering from bottom-left */}
          <path
            d="M11,57 L21,42 L35,48 L26,60 Z"
            fill="url(#strongFistWrap)"
            stroke="#0f172a"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M15,52 L29,56 M18,47 L32,51"
            stroke="#64748b"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          {/* Clenched Strong Fist striking forward */}
          <path
            d="M20,37 C18,30 20,21 26,18 L43,18 C48,18 51,22 50,28 L48,38 C47,43 43,46 37,46 L26,46 C22,46 20,42 20,37 Z"
            fill="url(#strongFistSkin)"
            stroke="#431407"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Knuckle ridges */}
          <path
            d="M27,19 L27,31 M34,18.5 L34,31 M41,19 L41,31"
            stroke="#7c2d12"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          {/* Folded thumb locked across fingers */}
          <path
            d="M23,32 C27,29 36,29 41,32 C43,34 42,39 38,40 L26,40 C22,40 21,35 23,32 Z"
            fill="url(#strongFistSkin)"
            stroke="#431407"
            strokeWidth="1.5"
          />
          {/* White-hot Taijutsu impact star at knuckles */}
          <polygon
            points="44,12 46,16.5 51,17 47,20 48.5,24.5 44,22 39.5,24.5 41,20 37,17 42,16.5"
            fill="#fef9c3"
            stroke="#eab308"
            strokeWidth="0.9"
          />
        </svg>
      );

    case 'advanced-healing':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="advHealBg" cx="50%" cy="48%" r="70%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="52%" stopColor="#065f46" />
              <stop offset="100%" stopColor="#022c22" />
            </radialGradient>
            <radialGradient id="advHealCore" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ecfdf5" />
              <stop offset="45%" stopColor="#34d399" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#advHealBg)" />
          {/* Radiant medical chakra halo */}
          <circle cx="32" cy="32" r="24" fill="url(#advHealCore)" />
          <circle
            cx="32"
            cy="32"
            r="21"
            fill="none"
            stroke="#6ee7b7"
            strokeWidth="1.6"
            opacity="0.85"
          />
          {/* Swirling restorative chakra ribbons */}
          <path
            d="M12,38 C16,22 26,13 42,14"
            fill="none"
            stroke="#a7f3d0"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.85"
          />
          <path
            d="M52,26 C48,42 38,51 22,50"
            fill="none"
            stroke="#6ee7b7"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.85"
          />
          {/* Luminous emerald healing cross */}
          <path
            d="M27,16 H37 V27 H48 V37 H37 V48 H27 V37 H16 V27 H27 Z"
            fill="#d1fae5"
            stroke="#047857"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Inner Byakugo Seal violet diamond */}
          <polygon
            points="32,24 37,32 32,40 27,32"
            fill="#7c3aed"
            stroke="#ede9fe"
            strokeWidth="1.2"
          />
          {/* Cleanse sparkles */}
          <circle cx="15" cy="17" r="2" fill="#ecfdf5" />
          <circle cx="50" cy="16" r="1.6" fill="#a7f3d0" />
          <circle cx="49" cy="48" r="2" fill="#ecfdf5" />
          <circle cx="15" cy="49" r="1.5" fill="#6ee7b7" />
        </svg>
      );

    case 'healing-principle':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="healPrinBg" cx="50%" cy="46%" r="72%">
              <stop offset="0%" stopColor="#14b8a6" />
              <stop offset="50%" stopColor="#0f766e" />
              <stop offset="100%" stopColor="#1e1b4b" />
            </radialGradient>
            <radialGradient id="healPrinAura" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#f0fdfa" stopOpacity="0.95" />
              <stop offset="48%" stopColor="#2dd4bf" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#0d9488" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="healPrinBlossom" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fbcfe8" />
              <stop offset="55%" stopColor="#f472b6" />
              <stop offset="100%" stopColor="#be185d" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#healPrinBg)" />
          {/* Protective Ninjutsu Shield outer ring */}
          <circle cx="32" cy="32" r="25" fill="url(#healPrinAura)" />
          <circle
            cx="32"
            cy="32"
            r="23"
            fill="none"
            stroke="#5eead4"
            strokeWidth="2"
            strokeDasharray="6 3"
            opacity="0.9"
          />
          <circle
            cx="32"
            cy="32"
            r="18"
            fill="none"
            stroke="#f9a8d4"
            strokeWidth="1.4"
            opacity="0.75"
          />
          {/* Sakura five-petal blossom emblem */}
          <g fill="url(#healPrinBlossom)" stroke="#831843" strokeWidth="1.1">
            <path d="M32,12 C36,14 37,20 32,26 C27,20 28,14 32,12 Z" />
            <path d="M51,26 C49,30 43,32 37,29 C41,23 47,22 51,26 Z" />
            <path d="M44,49 C39,49 35,44 35,38 C41,39 45,44 44,49 Z" />
            <path d="M20,49 C19,44 23,39 29,38 C29,44 25,49 20,49 Z" />
            <path d="M13,26 C17,22 23,23 27,29 C21,32 15,30 13,26 Z" />
          </g>
          {/* Radiant emerald healing cross core */}
          <path
            d="M29,21 H35 V29 H43 V35 H35 V43 H29 V35 H21 V29 H29 Z"
            fill="#d1fae5"
            stroke="#065f46"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Violet Hundred Healings diamond seal */}
          <polygon
            points="32,26.5 36,32 32,37.5 28,32"
            fill="#7c3aed"
            stroke="#f5f3ff"
            strokeWidth="1.1"
          />
          {/* Cleanse sparkles */}
          <circle cx="14" cy="14" r="2" fill="#ccfbf1" />
          <circle cx="51" cy="14" r="1.7" fill="#fbcfe8" />
          <circle cx="50" cy="51" r="2" fill="#99f6e4" />
          <circle cx="14" cy="50" r="1.6" fill="#fbcfe8" />
        </svg>
      );

    case 'bone-dance':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="boneDanceBg" cx="50%" cy="52%" r="70%">
              <stop offset="0%" stopColor="#6b21a8" />
              <stop offset="52%" stopColor="#3b0764" />
              <stop offset="100%" stopColor="#0f071a" />
            </radialGradient>
            <linearGradient id="boneBladeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fefce8" />
              <stop offset="55%" stopColor="#e7e5e4" />
              <stop offset="100%" stopColor="#a8a29e" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#boneDanceBg)" />
          {/* Curse Mark violet shock aura */}
          <circle cx="32" cy="34" r="22" fill="none" stroke="#c084fc" strokeWidth="1.5" opacity="0.6" />
          {/* Left and right bursting bone spikes */}
          <polygon
            points="10,16 25,35 17,44"
            fill="url(#boneBladeGrad)"
            stroke="#1c1917"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <polygon
            points="54,16 47,44 39,35"
            fill="url(#boneBladeGrad)"
            stroke="#1c1917"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Central Kaguya spine-lance blade */}
          <polygon
            points="32,6 40,34 36,56 28,56 24,34"
            fill="url(#boneBladeGrad)"
            stroke="#1c1917"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Vertebrae ridges on central bone spear */}
          <path
            d="M27,28 L37,28 M26.5,35 L37.5,35 M28,42 L36,42 M29,49 L35,49"
            stroke="#57534e"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Lower flanking bone thorns */}
          <polygon
            points="6,46 21,42 18,54"
            fill="#d6d3d1"
            stroke="#1c1917"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <polygon
            points="58,46 46,54 43,42"
            fill="#d6d3d1"
            stroke="#1c1917"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Crimson Kaguya dot accents */}
          <circle cx="29" cy="19" r="1.5" fill="#dc2626" />
          <circle cx="35" cy="19" r="1.5" fill="#dc2626" />
        </svg>
      );

    case 'fierce-pierce':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="fiercePierceBg" cx="50%" cy="50%" r="72%">
              <stop offset="0%" stopColor="#581c87" />
              <stop offset="55%" stopColor="#2e1065" />
              <stop offset="100%" stopColor="#090514" />
            </radialGradient>
            <linearGradient id="fierceSlashGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#dc2626" />
              <stop offset="55%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#fef08a" />
            </linearGradient>
            <linearGradient id="fierceTwinGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#9333ea" />
              <stop offset="60%" stopColor="#e879f9" />
              <stop offset="100%" stopColor="#fdf4ff" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#fiercePierceBg)" />
          {/* Impact shockwave rings */}
          <circle cx="44" cy="20" r="14" fill="none" stroke="#f97316" strokeWidth="1.4" opacity="0.55" />
          <circle cx="44" cy="20" r="8" fill="#fef08a" opacity="0.22" />
          {/* Primary diagonal piercing Taijutsu thrust */}
          <polygon
            points="7,53 38,24 33,18 57,8 46,32 41,27 13,57"
            fill="url(#fierceSlashGrad)"
            stroke="#1c1917"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Twin-demon secondary parallel piercing streak */}
          <polygon
            points="10,41 31,20 28,16 46,9 36,24 33,21 14,45"
            fill="url(#fierceTwinGrad)"
            opacity="0.92"
            stroke="#1c1917"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          {/* Speed and impact sparks */}
          <path
            d="M16,24 L26,14 M38,48 L52,34 M47,12 L55,14 M49,27 L57,25"
            stroke="#fde047"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="52" cy="19" r="2" fill="#fffbeb" />
          <circle cx="22" cy="48" r="1.6" fill="#f472b6" />
        </svg>
      );

    case 'rock-wall':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="rockWallSky" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#451a03" />
              <stop offset="55%" stopColor="#78350f" />
              <stop offset="100%" stopColor="#1c1917" />
            </linearGradient>
            <linearGradient id="rockWallStone" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#d6c29f" />
              <stop offset="48%" stopColor="#a68a64" />
              <stop offset="100%" stopColor="#5c4732" />
            </linearGradient>
            <linearGradient id="rockWallHighlight" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fef3c7" />
              <stop offset="100%" stopColor="#b48a5a" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#rockWallSky)" />
          {/* Rising golden earth-chakra burst */}
          <path
            d="M8,54 Q32,34 56,54"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="2"
            opacity="0.55"
          />
          {/* Left rock monolith */}
          <polygon
            points="6,56 10,20 22,14 25,56"
            fill="url(#rockWallStone)"
            stroke="#1c1917"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Right rock monolith */}
          <polygon
            points="39,56 42,16 54,22 58,56"
            fill="url(#rockWallStone)"
            stroke="#1c1917"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Central towering rock wall slab */}
          <polygon
            points="18,58 21,11 33,6 44,12 46,58"
            fill="url(#rockWallStone)"
            stroke="#1c1917"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Beveled top rock highlight */}
          <polygon
            points="21,11 33,6 44,12 38,18 26,17"
            fill="url(#rockWallHighlight)"
            opacity="0.65"
          />
          {/* Rugged fissures & earth cracks */}
          <path
            d="M32,14 L29,26 L35,34 L31,48 M23,31 L29,34 M42,27 L36,31 M13,34 L18,38 M50,36 L45,40"
            fill="none"
            stroke="#292524"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Ground debris & dust chunks */}
          <polygon points="8,58 14,50 22,58" fill="#78716c" stroke="#1c1917" strokeWidth="1.2" />
          <polygon points="44,58 51,49 58,58" fill="#78716c" stroke="#1c1917" strokeWidth="1.2" />
          <circle cx="14" cy="14" r="1.6" fill="#fde68a" opacity="0.85" />
          <circle cx="51" cy="13" r="1.5" fill="#fde68a" opacity="0.85" />
        </svg>
      );

    case 'spider-war-bow':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="spiderBowBg" cx="50%" cy="50%" r="72%">
              <stop offset="0%" stopColor="#14532d" />
              <stop offset="55%" stopColor="#052e16" />
              <stop offset="100%" stopColor="#09090b" />
            </radialGradient>
            <linearGradient id="spiderGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="48%" stopColor="#facc15" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#spiderBowBg)" />
          {/* Subtle golden spiderweb backdrop lines */}
          <path
            d="M32,4 L32,60 M4,32 L60,32 M12,12 L52,52 M52,12 L12,52"
            stroke="#fde047"
            strokeWidth="0.7"
            opacity="0.22"
          />
          <circle cx="32" cy="32" r="22" fill="none" stroke="#fde047" strokeWidth="0.8" opacity="0.22" />
          {/* Drawn silk bowstring */}
          <path
            d="M17,11 L15,49 L53,47"
            fill="none"
            stroke="#fef3c7"
            strokeWidth="1.5"
            strokeLinejoin="round"
            opacity="0.9"
          />
          {/* Curved golden Spider War Bow limbs */}
          <path
            d="M17,11 Q44,12 53,47"
            fill="none"
            stroke="#1c1917"
            strokeWidth="7.2"
            strokeLinecap="round"
          />
          <path
            d="M17,11 Q44,12 53,47"
            fill="none"
            stroke="url(#spiderGoldGrad)"
            strokeWidth="4.6"
            strokeLinecap="round"
          />
          {/* Golden chakra arrow nocked and aimed diagonally up-right */}
          <line
            x1="15"
            y1="49"
            x2="51"
            y2="13"
            stroke="#1c1917"
            strokeWidth="4.8"
            strokeLinecap="round"
          />
          <line
            x1="15"
            y1="49"
            x2="51"
            y2="13"
            stroke="url(#spiderGoldGrad)"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          {/* Piercing spiral golden arrowhead */}
          <polygon
            points="57,7 53,22 48,16 42,11"
            fill="url(#spiderGoldGrad)"
            stroke="#1c1917"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          {/* Arrow fletching / energy fins */}
          <path
            d="M12,45 L20,44 M19,52 L20,44 M10,50 L16,48"
            stroke="#fef08a"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          {/* Bright target gleam at arrow tip */}
          <circle cx="54" cy="10" r="2.2" fill="#fffbeb" />
          <circle cx="40" cy="24" r="1.4" fill="#fde047" opacity="0.9" />
        </svg>
      );

    case 'demonic-flute':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="demonicFluteBg" cx="50%" cy="50%" r="72%">
              <stop offset="0%" stopColor="#6b21a8" />
              <stop offset="52%" stopColor="#3b0764" />
              <stop offset="100%" stopColor="#090412" />
            </radialGradient>
            <linearGradient id="fluteMetalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e2e8f0" />
              <stop offset="48%" stopColor="#64748b" />
              <stop offset="100%" stopColor="#1e293b" />
            </linearGradient>
            <linearGradient id="fluteWaveGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#f43f5e" />
              <stop offset="55%" stopColor="#e879f9" />
              <stop offset="100%" stopColor="#f5d0fe" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#demonicFluteBg)" />
          {/* Eerie concentric soundwave ripples */}
          <path
            d="M14,22 Q26,8 42,14"
            fill="none"
            stroke="url(#fluteWaveGrad)"
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.9"
          />
          <path
            d="M20,28 Q31,16 47,21"
            fill="none"
            stroke="#c084fc"
            strokeWidth="1.7"
            strokeLinecap="round"
            opacity="0.78"
          />
          <path
            d="M22,50 Q38,56 52,42"
            fill="none"
            stroke="url(#fluteWaveGrad)"
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.9"
          />
          <path
            d="M17,43 Q32,48 45,36"
            fill="none"
            stroke="#f43f5e"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.72"
          />
          {/* Diagonal Demonic Flute barrel */}
          <line
            x1="10"
            y1="52"
            x2="54"
            y2="12"
            stroke="#0f172a"
            strokeWidth="9.5"
            strokeLinecap="round"
          />
          <line
            x1="10"
            y1="52"
            x2="54"
            y2="12"
            stroke="url(#fluteMetalGrad)"
            strokeWidth="6.2"
            strokeLinecap="round"
          />
          {/* Crimson ornamental rings on flute */}
          <line x1="17" y1="43" x2="21" y2="48" stroke="#be123c" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="43" y1="16" x2="47" y2="21" stroke="#be123c" strokeWidth="2.2" strokeLinecap="round" />
          {/* Finger holes along flute */}
          <circle cx="24" cy="39" r="1.4" fill="#090412" />
          <circle cx="30" cy="34" r="1.4" fill="#090412" />
          <circle cx="36" cy="28" r="1.4" fill="#090412" />
          <circle cx="42" cy="23" r="1.4" fill="#090412" />
          {/* Spectral musical pulse notes */}
          <circle cx="15" cy="18" r="2.2" fill="#f0abfc" />
          <path d="M17,18 L17,10 L23,12" fill="none" stroke="#f0abfc" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="49" cy="48" r="2" fill="#fda4af" />
          <path d="M51,48 L51,41 L56,43" fill="none" stroke="#fda4af" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'c2':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="c2Bg" cx="50%" cy="48%" r="72%">
              <stop offset="0%" stopColor="#f97316" />
              <stop offset="48%" stopColor="#9a3412" />
              <stop offset="100%" stopColor="#1c0804" />
            </radialGradient>
            <radialGradient id="c2BlastGlow" cx="50%" cy="50%" r="52%">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="52%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#ea580c" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="c2ClayGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="60%" stopColor="#f1f5f9" />
              <stop offset="100%" stopColor="#cbd5e1" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#c2Bg)" />
          {/* Detonation starburst backdrop */}
          <circle cx="32" cy="34" r="24" fill="url(#c2BlastGlow)" opacity="0.82" />
          <polygon
            points="32,4 37,17 50,10 45,23 59,25 47,34 57,46 43,45 43,58 32,49 21,58 21,45 7,46 17,34 5,25 19,23 14,10 27,17"
            fill="#f59e0b"
            opacity="0.34"
          />
          {/* C2 Clay Dragon wings & sculpted body */}
          <path
            d="M7,27 C13,18 22,19 28,26 L24,33 C16,32 10,31 7,27 Z"
            fill="url(#c2ClayGrad)"
            stroke="#334155"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M57,27 C51,18 42,19 36,26 L40,33 C48,32 54,31 57,27 Z"
            fill="url(#c2ClayGrad)"
            stroke="#334155"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* C2 Dragon horned head & neck */}
          <path
            d="M25,46 C22,38 24,25 32,16 C40,25 42,38 39,46 L32,42 Z"
            fill="url(#c2ClayGrad)"
            stroke="#1e293b"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Swept clay horns */}
          <path
            d="M27,20 L21,11 L29,16 M37,20 L43,11 L35,16"
            fill="#f8fafc"
            stroke="#1e293b"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Dragon glowing eyes & jaw */}
          <circle cx="29" cy="26" r="1.7" fill="#dc2626" />
          <circle cx="35" cy="26" r="1.7" fill="#dc2626" />
          <path d="M28,33 Q32,37 36,33" fill="none" stroke="#475569" strokeWidth="1.5" strokeLinecap="round" />
          {/* Detonating C2 clay mine orb below */}
          <circle cx="32" cy="51" r="6.5" fill="#fef08a" stroke="#dc2626" strokeWidth="1.8" />
          <circle cx="32" cy="51" r="2.8" fill="#ffffff" />
          {/* Flying sparks */}
          <circle cx="14" cy="48" r="2" fill="#fde047" />
          <circle cx="50" cy="48" r="2" fill="#fde047" />
          <circle cx="16" cy="14" r="1.5" fill="#fef9c3" />
          <circle cx="48" cy="14" r="1.5" fill="#fef9c3" />
        </svg>
      );

    case 'red-puppet-strike':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="rpsBg" cx="50%" cy="46%" r="72%">
              <stop offset="0%" stopColor="#991b1b" />
              <stop offset="52%" stopColor="#450a0a" />
              <stop offset="100%" stopColor="#120408" />
            </radialGradient>
            <linearGradient id="rpsCloak" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="55%" stopColor="#b91c1c" />
              <stop offset="100%" stopColor="#5b0b12" />
            </linearGradient>
            <linearGradient id="rpsBlade" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f8fafc" />
              <stop offset="55%" stopColor="#cbd5e1" />
              <stop offset="100%" stopColor="#9333ea" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#rpsBg)" />
          {/* Crimson aura glow */}
          <circle cx="32" cy="34" r="24" fill="#dc2626" opacity="0.28" />
          {/* Glowing cyan chakra puppet threads */}
          <path
            d="M14,4 L24,25 M26,3 L30,22 M38,3 L34,22 M50,4 L40,25"
            stroke="#67e8f9"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.88"
          />
          {/* Crossed crimson-poisoned puppet blades */}
          <path
            d="M8,52 L28,34 L31,37 L12,56 Z"
            fill="url(#rpsBlade)"
            stroke="#3b0764"
            strokeWidth="1.2"
          />
          <path
            d="M56,52 L36,34 L33,37 L52,56 Z"
            fill="url(#rpsBlade)"
            stroke="#3b0764"
            strokeWidth="1.2"
          />
          {/* Red-robed puppet torso & shoulders */}
          <path
            d="M17,56 L22,33 Q32,28 42,33 L47,56 Z"
            fill="url(#rpsCloak)"
            stroke="#1f0507"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Puppet head with hinged wooden jaw joints */}
          <rect
            x="24"
            y="16"
            width="16"
            height="17"
            rx="5"
            fill="#f5d0b5"
            stroke="#3b1610"
            strokeWidth="1.6"
          />
          <path d="M27,27 L27,33 M37,27 L37,33 M27,29 L37,29" stroke="#5c281b" strokeWidth="1.3" />
          {/* Crimson puppet eyes */}
          <ellipse cx="28.5" cy="23" rx="2.1" ry="1.5" fill="#dc2626" />
          <ellipse cx="35.5" cy="23" rx="2.1" ry="1.5" fill="#dc2626" />
          {/* Red sand core emblem on chest */}
          <circle cx="32" cy="43" r="4.6" fill="#fef08a" stroke="#dc2626" strokeWidth="1.8" />
          <circle cx="32" cy="43" r="2" fill="#dc2626" />
          {/* Venom slash sparks */}
          <path d="M10,36 Q20,28 24,38" fill="none" stroke="#c084fc" strokeWidth="1.8" strokeLinecap="round" opacity="0.85" />
          <path d="M54,36 Q44,28 40,38" fill="none" stroke="#c084fc" strokeWidth="1.8" strokeLinecap="round" opacity="0.85" />
          <circle cx="11" cy="45" r="2" fill="#a855f7" />
          <circle cx="53" cy="45" r="2" fill="#a855f7" />
        </svg>
      );

    case 'poison-hands':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <defs>
            <radialGradient id="phBg" cx="50%" cy="46%" r="72%">
              <stop offset="0%" stopColor="#581c87" />
              <stop offset="54%" stopColor="#2e1065" />
              <stop offset="100%" stopColor="#090414" />
            </radialGradient>
            <linearGradient id="phVenom" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#e879f9" />
              <stop offset="48%" stopColor="#a855f7" />
              <stop offset="100%" stopColor="#4c1d95" />
            </linearGradient>
            <linearGradient id="phPalm" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fde6c4" />
              <stop offset="65%" stopColor="#d8b49c" />
              <stop offset="100%" stopColor="#9d7362" />
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="4" fill="url(#phBg)" />
          {/* Toxic violet mist aura */}
          <circle cx="32" cy="33" r="24" fill="#9333ea" opacity="0.34" />
          <circle cx="32" cy="33" r="17" fill="none" stroke="#c084fc" strokeWidth="1.2" strokeDasharray="3 2.5" opacity="0.7" />
          {/* Cyan chakra puppet threads descending from fingertips */}
          <path
            d="M19,20 L11,6 M27,16 L24,4 M36,16 L39,4 M44,21 L53,7"
            stroke="#67e8f9"
            strokeWidth="1.35"
            strokeLinecap="round"
            opacity="0.88"
          />
          {/* Swirling venom clouds behind hand */}
          <path
            d="M8,44 Q14,34 22,40 Q28,44 20,54 Q10,54 8,44 Z"
            fill="url(#phVenom)"
            opacity="0.78"
          />
          <path
            d="M56,42 Q50,32 42,38 Q36,44 44,54 Q54,53 56,42 Z"
            fill="url(#phVenom)"
            opacity="0.78"
          />
          {/* Puppeteer palm & outstretched fingers */}
          <path
            d="M23,56 L21,41 L17,27 C16.5,24.5 19.5,23.5 21,26 L25,35 L25,19 C25,16.5 28.5,16.5 29,19 L30,33 L33,17 C33.5,14.5 37,15 37,17.8 L36.5,33 L41,22 C42,19.8 45.2,21 44.3,23.6 L40,38 L45,35 C47.3,33.8 49,36.6 46.8,38.8 L40,46 L39,56 Z"
            fill="url(#phPalm)"
            stroke="#2e1065"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          {/* Glowing seal & venom core on palm */}
          <circle cx="32" cy="43" r="5.6" fill="#3b0764" stroke="#f0abfc" strokeWidth="1.5" />
          <circle cx="32" cy="43" r="2.7" fill="#c084fc" />
          <circle cx="32" cy="43" r="1.2" fill="#fef08a" />
          {/* Dripping toxic poison beads */}
          <circle cx="15" cy="24" r="2.1" fill="#d946ef" />
          <circle cx="49" cy="24" r="2.1" fill="#d946ef" />
          <circle cx="12" cy="36" r="1.6" fill="#a855f7" />
          <circle cx="52" cy="35" r="1.6" fill="#a855f7" />
          <circle cx="26" cy="11" r="1.4" fill="#67e8f9" />
          <circle cx="38" cy="11" r="1.4" fill="#67e8f9" />
        </svg>
      );

    case 'tsukuyomi':
    default:
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect width="64" height="64" rx="4" fill="#1f0818" />
          <circle cx="32" cy="32" r="20" fill="#991b1b" stroke="#fca5a5" strokeWidth="1.5" />
          <path d="M16,32 Q32,16 48,32 Q32,48 16,32 Z" fill="#111827" />
          <circle cx="32" cy="32" r="5" fill="#ef4444" />
        </svg>
      );
  }
};
