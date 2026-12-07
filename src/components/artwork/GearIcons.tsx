import React from 'react';

export const GEAR_ITEM_IMAGE_MAP: Record<string, string> = {
  kunai: '/assets/aistudio/image_56b0f347.png',
  'kunai-ii': '/assets/aistudio/image_f4bd2e25.png',
  'armor-ii': '/assets/aistudio/image_e74838d4.png',
  'necklace-ii': '/assets/aistudio/image_ba4c522c.png',
  'gloves-ii': '/assets/aistudio/image_4cc4eaa8.png',
  'shoes-ii': '/assets/aistudio/image_2d770742.png',
  'headband-ii': '/assets/aistudio/image_1f744b94.png',
  'ring-ii': '/assets/aistudio/image_3baeed98.png',
  'shuriken-ii': '/assets/aistudio/image_9addf209.png',
  'leaf-headband': '/assets/aistudio/image_f3198492.png',
  'chunin-armor': '/assets/aistudio/image_0ee8799c.png',
  'ninja-shoes': '/assets/aistudio/image_de9086f0.png',
  'leaf-necklace': '/assets/aistudio/image_ddb089dc.png',
  'tactical-gloves': '/assets/aistudio/image_93087a41.png',
  'chunin-ring': '/assets/aistudio/image_a32f765a.png',
  'light-shuriken': '/assets/aistudio/image_ce891db9.png',
  'shukaku-body': '/assets/aistudio/image_7809840e.png',
  gamabunta: '/assets/aistudio/image_f0c1920a.png',
  'might-guy-suit': '/assets/aistudio/image_089aa989.png',
  'mighty-belt': '/assets/aistudio/image_e71fe2d4.png',
  'hand-bandages': '/assets/aistudio/image_cc87c71e.png',
  'tsunade-coat': '/assets/aistudio/image_68f9b1c6.png',
  'tsunade-necklace': '/assets/aistudio/image_53674bb8.png',
  'orochimaru-ring': '/assets/aistudio/image_d16b2fbf.png',
  'sword-of-kusanagi': '/assets/aistudio/image_9ab90750.png',
  'itachi-ring': '/assets/aistudio/image_2adbff73.png',
  'totsuka-blade': '/assets/aistudio/image_d9db0018.png',
  slug: '/assets/aistudio/image_dd4e32e8.png',
  'clay-bird': '/assets/aistudio/image_d2d139f1.png',
  'clay-body': '/assets/aistudio/image_e5e72b48.png',
  kamui: '/assets/aistudio/image_76f278e6.png',
  sacrifice: '/assets/aistudio/image_c4a8faf0.png',
  'sakura-gloves': '/assets/aistudio/image_026d6451.png',
  'puppet-tail': '/assets/aistudio/image_dad25560.png',
  samehada: '/assets/aistudio/image_c19ae40b.png',
  'chidori-gauntlet': '/assets/aistudio/image_681a0d1a.png',
};

export const TacticalGlovesIcon: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <img
    src={GEAR_ITEM_IMAGE_MAP['tactical-gloves']}
    alt="Tactical Gloves"
    className={`${className} object-cover rounded-[2px]`}
    draggable={false}
  />
);

export const ChuninRingIcon: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <img
    src={GEAR_ITEM_IMAGE_MAP['chunin-ring']}
    alt="Chunin Ring"
    className={`${className} object-cover rounded-[2px]`}
    draggable={false}
  />
);

export const LightShurikenIcon: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <img
    src={GEAR_ITEM_IMAGE_MAP['light-shuriken']}
    alt="Light Shuriken"
    className={`${className} object-cover rounded-[2px]`}
    draggable={false}
  />
);

export const ShukakuBodyIcon: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <img
    src={GEAR_ITEM_IMAGE_MAP['shukaku-body']}
    alt="Shukaku Body"
    className={`${className} object-cover rounded-[2px]`}
    draggable={false}
  />
);

export const GamabuntaIcon: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <img
    src={GEAR_ITEM_IMAGE_MAP.gamabunta}
    alt="Gamabunta"
    className={`${className} object-cover rounded-[2px]`}
    draggable={false}
  />
);

export const MightGuySuitIcon: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <img
    src={GEAR_ITEM_IMAGE_MAP['might-guy-suit']}
    alt="Might Guy Suit"
    className={`${className} object-cover rounded-[2px]`}
    draggable={false}
  />
);

export const MightyBeltIcon: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <img
    src={GEAR_ITEM_IMAGE_MAP['mighty-belt']}
    alt="Mighty Belt"
    className={`${className} object-cover rounded-[2px]`}
    draggable={false}
  />
);

export const HandBandagesIcon: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <img
    src={GEAR_ITEM_IMAGE_MAP['hand-bandages']}
    alt="Hand Bandages"
    className={`${className} object-cover rounded-[2px]`}
    draggable={false}
  />
);

export const TsunadeCoatIcon: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <img
    src={GEAR_ITEM_IMAGE_MAP['tsunade-coat']}
    alt="Tsunade Coat"
    className={`${className} object-cover rounded-[2px]`}
    draggable={false}
  />
);

export const TsunadeNecklaceIcon: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <img
    src={GEAR_ITEM_IMAGE_MAP['tsunade-necklace']}
    alt="Tsunade Necklace"
    className={`${className} object-cover rounded-[2px]`}
    draggable={false}
  />
);

export const Kunai2Icon: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <img
    src={GEAR_ITEM_IMAGE_MAP['kunai-ii']}
    alt="Kunai II"
    className={`${className} object-cover rounded-[2px]`}
    draggable={false}
  />
);

export const Armor2Icon: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <img
    src={GEAR_ITEM_IMAGE_MAP['armor-ii']}
    alt="Armor II"
    className={`${className} object-cover rounded-[2px]`}
    draggable={false}
  />
);

export const Necklace2Icon: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <img
    src={GEAR_ITEM_IMAGE_MAP['necklace-ii']}
    alt="Necklace II"
    className={`${className} object-cover rounded-[2px]`}
    draggable={false}
  />
);

export const Gloves2Icon: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <img
    src={GEAR_ITEM_IMAGE_MAP['gloves-ii']}
    alt="Gloves II"
    className={`${className} object-cover rounded-[2px]`}
    draggable={false}
  />
);

export const Shoes2Icon: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <img
    src={GEAR_ITEM_IMAGE_MAP['shoes-ii']}
    alt="Shoes II"
    className={`${className} object-cover rounded-[2px]`}
    draggable={false}
  />
);

export const Headband2Icon: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <img
    src={GEAR_ITEM_IMAGE_MAP['headband-ii']}
    alt="Headband II"
    className={`${className} object-cover rounded-[2px]`}
    draggable={false}
  />
);

export const Ring2Icon: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <img
    src={GEAR_ITEM_IMAGE_MAP['ring-ii']}
    alt="Ring II"
    className={`${className} object-cover rounded-[2px]`}
    draggable={false}
  />
);

export const Shuriken2Icon: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <img
    src={GEAR_ITEM_IMAGE_MAP['shuriken-ii']}
    alt="Shuriken II"
    className={`${className} object-cover rounded-[2px]`}
    draggable={false}
  />
);

export const OrochimaruRingIcon: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <img
    src={GEAR_ITEM_IMAGE_MAP['orochimaru-ring']}
    alt="Orochimaru Ring"
    className={`${className} object-cover rounded-[2px]`}
    draggable={false}
  />
);

export const SwordOfKusanagiIcon: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <img
    src={GEAR_ITEM_IMAGE_MAP['sword-of-kusanagi']}
    alt="Sword of Kusanagi"
    className={`${className} object-cover rounded-[2px]`}
    draggable={false}
  />
);

export const ItachiRingIcon: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <img
    src={GEAR_ITEM_IMAGE_MAP['itachi-ring']}
    alt="Itachi Ring"
    className={`${className} object-cover rounded-[2px]`}
    draggable={false}
  />
);

export const TotsukaBladeIcon: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <img
    src={GEAR_ITEM_IMAGE_MAP['totsuka-blade']}
    alt="Totsuka Blade"
    className={`${className} object-cover rounded-[2px]`}
    draggable={false}
  />
);

export const SlugIcon: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <img
    src={GEAR_ITEM_IMAGE_MAP.slug}
    alt="Slug"
    className={`${className} object-cover rounded-[2px]`}
    draggable={false}
  />
);

export const ClayBirdIcon: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <img
    src={GEAR_ITEM_IMAGE_MAP['clay-bird']}
    alt="Clay Bird"
    className={`${className} object-cover rounded-[2px]`}
    draggable={false}
  />
);

export const ClayBodyIcon: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <img
    src={GEAR_ITEM_IMAGE_MAP['clay-body']}
    alt="Clay Body"
    className={`${className} object-cover rounded-[2px]`}
    draggable={false}
  />
);

export const KamuiGearIcon: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <img
    src={GEAR_ITEM_IMAGE_MAP.kamui}
    alt="Kamui"
    className={`${className} object-cover rounded-[2px]`}
    draggable={false}
  />
);

export const SacrificeGearIcon: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <img
    src={GEAR_ITEM_IMAGE_MAP.sacrifice}
    alt="Sacrifice"
    className={`${className} object-cover rounded-[2px]`}
    draggable={false}
  />
);

export const SakuraGlovesIcon: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <img
    src={GEAR_ITEM_IMAGE_MAP['sakura-gloves']}
    alt="Sakura Gloves"
    className={`${className} object-cover rounded-[2px]`}
    draggable={false}
  />
);

export const PuppetTailIcon: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <img
    src={GEAR_ITEM_IMAGE_MAP['puppet-tail']}
    alt="Puppet Tail"
    className={`${className} object-cover rounded-[2px]`}
    draggable={false}
  />
);

export const SamehadaIcon: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <img
    src={GEAR_ITEM_IMAGE_MAP.samehada}
    alt="Samehada"
    className={`${className} object-cover rounded-[2px]`}
    draggable={false}
  />
);

export const ChidoriGauntletIcon: React.FC<{ className?: string }> = ({
  className = 'w-8 h-8',
}) => (
  <img
    src={GEAR_ITEM_IMAGE_MAP['chidori-gauntlet']}
    alt="Chidori Gauntlet"
    className={`${className} object-cover rounded-[2px]`}
    draggable={false}
  />
);

export const EquipmentSlotIcon: React.FC<{
  slotKey: 'headband' | 'armor' | 'gauntlet' | 'kunai' | 'necklace' | 'ring' | 'shuriken' | 'boots';
  equipped?: boolean;
  imageUrl?: string;
  alt?: string;
}> = ({ slotKey, equipped = false, imageUrl, alt }) => {
  const resolvedImageUrl =
    imageUrl ??
    (alt === 'Kunai II'
      ? GEAR_ITEM_IMAGE_MAP['kunai-ii']
      : alt === 'Armor II'
        ? GEAR_ITEM_IMAGE_MAP['armor-ii']
        : alt === 'Necklace II'
          ? GEAR_ITEM_IMAGE_MAP['necklace-ii']
          : alt === 'Gloves II'
            ? GEAR_ITEM_IMAGE_MAP['gloves-ii']
            : alt === 'Shoes II'
              ? GEAR_ITEM_IMAGE_MAP['shoes-ii']
              : alt === 'Headband II'
                ? GEAR_ITEM_IMAGE_MAP['headband-ii']
                : alt === 'Ring II'
                  ? GEAR_ITEM_IMAGE_MAP['ring-ii']
                  : alt === 'Shuriken II'
                    ? GEAR_ITEM_IMAGE_MAP['shuriken-ii']
                    : alt === 'Tactical Gloves'
        ? GEAR_ITEM_IMAGE_MAP['tactical-gloves']
        : alt === 'Chunin Ring'
          ? GEAR_ITEM_IMAGE_MAP['chunin-ring']
          : alt === 'Light Shuriken'
            ? GEAR_ITEM_IMAGE_MAP['light-shuriken']
            : alt === 'Shukaku Body'
              ? GEAR_ITEM_IMAGE_MAP['shukaku-body']
              : alt === 'Gamabunta'
                ? GEAR_ITEM_IMAGE_MAP.gamabunta
                : alt === 'Might Guy Suit'
                  ? GEAR_ITEM_IMAGE_MAP['might-guy-suit']
                  : alt === 'Mighty Belt'
                    ? GEAR_ITEM_IMAGE_MAP['mighty-belt']
                    : alt === 'Hand Bandages'
                      ? GEAR_ITEM_IMAGE_MAP['hand-bandages']
                      : alt === 'Tsunade Coat'
                        ? GEAR_ITEM_IMAGE_MAP['tsunade-coat']
                        : alt === 'Tsunade Necklace'
                          ? GEAR_ITEM_IMAGE_MAP['tsunade-necklace']
                          : alt === 'Orochimaru Ring'
                            ? GEAR_ITEM_IMAGE_MAP['orochimaru-ring']
                            : alt === 'Sword of Kusanagi'
                              ? GEAR_ITEM_IMAGE_MAP['sword-of-kusanagi']
                              : alt === 'Itachi Ring'
                                ? GEAR_ITEM_IMAGE_MAP['itachi-ring']
                                : alt === 'Totsuka Blade'
                                  ? GEAR_ITEM_IMAGE_MAP['totsuka-blade']
                                  : alt === 'Slug'
                                    ? GEAR_ITEM_IMAGE_MAP.slug
                                    : alt === 'Clay Bird'
                                      ? GEAR_ITEM_IMAGE_MAP['clay-bird']
                                      : alt === 'Clay Body'
                                        ? GEAR_ITEM_IMAGE_MAP['clay-body']
                                        : alt === 'Kamui'
                                          ? GEAR_ITEM_IMAGE_MAP.kamui
                                          : alt === 'Sacrifice'
                                            ? GEAR_ITEM_IMAGE_MAP.sacrifice
                                            : alt === 'Sakura Gloves'
                                              ? GEAR_ITEM_IMAGE_MAP['sakura-gloves']
                                              : alt === 'Puppet Tail'
                                                ? GEAR_ITEM_IMAGE_MAP['puppet-tail']
                                                : alt === 'Samehada'
                                                  ? GEAR_ITEM_IMAGE_MAP.samehada
                                                  : alt === 'Chidori Gauntlet'
                                                    ? GEAR_ITEM_IMAGE_MAP['chidori-gauntlet']
                                                    : undefined);
  if (resolvedImageUrl) {
    return (
      <img
        src={resolvedImageUrl}
        alt={alt ?? slotKey}
        className={`w-full h-full object-cover rounded-[2px] ${equipped ? '' : 'grayscale opacity-75'}`}
        draggable={false}
      />
    );
  }

  const main = equipped ? '#eab308' : '#52525b';
  const dark = equipped ? '#854d0e' : '#27272a';
  const accent = equipped ? '#93c5fd' : '#71717a';
  const stroke = equipped ? '#1c1917' : '#18181b';

  return (
    <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)]" aria-hidden="true">
      {slotKey === 'headband' && (
        <g>
          <path d="M10,30 Q32,16 54,30 Q52,42 32,38 Q12,42 10,30 Z" fill={dark} stroke={stroke} strokeWidth="2.4" />
          <path d="M52,32 L60,40 L54,43 L48,36 Z" fill={dark} stroke={stroke} strokeWidth="2" />
          <rect x="20" y="21" width="24" height="12" rx="2.5" fill={accent} stroke={stroke} strokeWidth="2.2" />
          <path d="M27,27 Q32,23 36,27 Q34,30 30,28" fill="none" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )}
      {slotKey === 'armor' && (
        <g>
          <path d="M20,14 L44,14 L52,26 L44,32 L44,52 L20,52 L20,32 L12,26 Z" fill={main} stroke={stroke} strokeWidth="2.4" />
          <path d="M25,14 L32,24 L39,14" fill="none" stroke={dark} strokeWidth="2.5" />
          <rect x="22" y="34" width="20" height="7" rx="1.5" fill={dark} stroke={stroke} strokeWidth="1.6" />
          <rect x="24" y="43" width="16" height="6" rx="1.5" fill={dark} stroke={stroke} strokeWidth="1.6" />
        </g>
      )}
      {slotKey === 'gauntlet' && (
        <g>
          <path d="M20,16 L44,14 L48,38 L38,50 L20,46 L16,28 Z" fill={main} stroke={stroke} strokeWidth="2.4" />
          <path d="M22,26 L44,24" stroke={dark} strokeWidth="3" />
          <path d="M22,36 L43,34" stroke={dark} strokeWidth="3" />
          <circle cx="33" cy="20" r="3" fill={accent} stroke={stroke} strokeWidth="1.5" />
        </g>
      )}
      {slotKey === 'kunai' && (
        <g>
          <g transform="rotate(-14 26 32)">
            <polygon points="24,10 31,26 24,38 17,26" fill={accent} stroke={stroke} strokeWidth="2.2" />
            <rect x="22.5" y="38" width="3" height="10" fill={dark} stroke={stroke} strokeWidth="1.5" />
            <circle cx="24" cy="51" r="4" fill="none" stroke={stroke} strokeWidth="2.4" />
          </g>
          <g transform="rotate(14 38 32)">
            <polygon points="38,10 45,26 38,38 31,26" fill={accent} stroke={stroke} strokeWidth="2.2" />
            <rect x="36.5" y="38" width="3" height="10" fill={dark} stroke={stroke} strokeWidth="1.5" />
            <circle cx="38" cy="51" r="4" fill="none" stroke={stroke} strokeWidth="2.4" />
          </g>
        </g>
      )}
      {slotKey === 'necklace' && (
        <g>
          <ellipse cx="32" cy="30" rx="18" ry="16" fill="none" stroke={dark} strokeWidth="3" />
          {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const cx = 32 + Math.cos(rad) * 18;
            const cy = 30 + Math.sin(rad) * 16;
            return <circle key={deg} cx={cx} cy={cy} r="4.2" fill={main} stroke={stroke} strokeWidth="1.6" />;
          })}
          <path d="M29,46 L35,46 L33,56 L31,56 Z" fill={accent} stroke={stroke} strokeWidth="1.8" />
        </g>
      )}
      {slotKey === 'ring' && (
        <g>
          <ellipse cx="32" cy="34" rx="17" ry="15" fill="none" stroke={main} strokeWidth="7" />
          <ellipse cx="32" cy="34" rx="17" ry="15" fill="none" stroke={stroke} strokeWidth="2" />
          <rect x="26" y="13" width="12" height="10" rx="2.5" fill={accent} stroke={stroke} strokeWidth="2.2" />
        </g>
      )}
      {slotKey === 'shuriken' && (
        <g>
          <polygon
            points="32,8 38,26 56,32 38,38 32,56 26,38 8,32 26,26"
            fill={accent}
            stroke={stroke}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="32" r="5" fill={dark} stroke={stroke} strokeWidth="2" />
        </g>
      )}
      {slotKey === 'boots' && (
        <g>
          <path d="M22,14 L38,14 L40,38 L50,43 L50,51 L20,51 L20,36 Z" fill={dark} stroke={stroke} strokeWidth="2.4" />
          <rect x="21" y="22" width="17" height="5" fill={main} stroke={stroke} strokeWidth="1.6" />
          <rect x="20" y="46" width="30" height="5" fill={main} stroke={stroke} strokeWidth="1.6" />
        </g>
      )}
    </svg>
  );
};
