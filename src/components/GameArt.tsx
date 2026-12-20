import React from 'react';
import type { WeaponId } from '../data/weapons';

export type CharacterArtId =
  | 'slime'
  | 'slime-king'
  | 'acorn'
  | 'butterfly'
  | 'sheep'
  | 'rabbit'
  | 'fox'
  | 'squirrel'
  | 'bear'
  | 'crab'
  | 'puffer'
  | 'kraken'
  | 'dolphin'
  | 'tricera'
  | 'flame'
  | 'dino'
  | 'dust'
  | 'imp'
  | 'ghost'
  | 'star'
  | 'knight'
  | 'spark'
  | 'dragon';

const STROKE = '#233046';

interface CharacterArtProps {
  artId: CharacterArtId;
  size?: number;
  className?: string;
}

/**
 * 統一テイストのオリジナルSVGモンスター・ボス・おともアート
 */
export const CharacterArt: React.FC<CharacterArtProps> = ({
  artId,
  size = 84,
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      className={`game-art-svg ${className}`}
      aria-hidden="true"
    >
      {/* 足元の柔らかい影 */}
      <ellipse cx="60" cy="106" rx="34" ry="8" fill="rgba(35,48,70,0.14)" />

      {(artId === 'slime' || artId === 'slime-king') && (
        <g>
          <path
            d="M22 86 C20 52, 42 28, 60 28 C78 28, 100 52, 98 86 C97 98, 82 103, 60 103 C38 103, 23 98, 22 86 Z"
            fill={artId === 'slime-king' ? '#38bdf8' : '#4ade80'}
            stroke={STROKE}
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          <ellipse cx="42" cy="52" rx="10" ry="6" transform="rotate(-24 42 52)" fill="rgba(255,255,255,0.55)" />
          <circle cx="46" cy="70" r="6" fill={STROKE} />
          <circle cx="74" cy="70" r="6" fill={STROKE} />
          <circle cx="44" cy="68" r="2.2" fill="#ffffff" />
          <circle cx="72" cy="68" r="2.2" fill="#ffffff" />
          <ellipse cx="36" cy="79" rx="5.5" ry="3.2" fill="#fb7185" opacity="0.65" />
          <ellipse cx="84" cy="79" rx="5.5" ry="3.2" fill="#fb7185" opacity="0.65" />
          <path d="M52 80 Q60 88 68 80" fill="none" stroke={STROKE} strokeWidth="4" strokeLinecap="round" />
          {artId === 'slime-king' && (
            <path
              d="M40 31 L44 13 L55 23 L60 10 L65 23 L76 13 L80 31 Z"
              fill="#fbbf24"
              stroke={STROKE}
              strokeWidth="4"
              strokeLinejoin="round"
            />
          )}
        </g>
      )}

      {artId === 'acorn' && (
        <g>
          <path d="M60 16 L60 28" stroke={STROKE} strokeWidth="6" strokeLinecap="round" />
          <path d="M32 54 C32 84, 44 102, 60 102 C76 102, 88 84, 88 54 Z" fill="#d97706" stroke={STROKE} strokeWidth="4.5" />
          <path d="M24 54 C24 34, 40 24, 60 24 C80 24, 96 34, 96 54 Z" fill="#92400e" stroke={STROKE} strokeWidth="4.5" strokeLinejoin="round" />
          <circle cx="48" cy="72" r="5" fill={STROKE} />
          <circle cx="72" cy="72" r="5" fill={STROKE} />
          <circle cx="46.5" cy="70.5" r="1.8" fill="#fff" />
          <circle cx="70.5" cy="70.5" r="1.8" fill="#fff" />
          <path d="M54 82 Q60 87 66 82" fill="none" stroke={STROKE} strokeWidth="3.8" strokeLinecap="round" />
        </g>
      )}

      {artId === 'butterfly' && (
        <g>
          <ellipse cx="34" cy="52" rx="22" ry="18" fill="#f472b6" stroke={STROKE} strokeWidth="4.5" />
          <ellipse cx="86" cy="52" rx="22" ry="18" fill="#f472b6" stroke={STROKE} strokeWidth="4.5" />
          <ellipse cx="38" cy="78" rx="16" ry="14" fill="#fbbf24" stroke={STROKE} strokeWidth="4.5" />
          <ellipse cx="82" cy="78" rx="16" ry="14" fill="#fbbf24" stroke={STROKE} strokeWidth="4.5" />
          <rect x="50" y="34" width="20" height="58" rx="10" fill="#fef3c7" stroke={STROKE} strokeWidth="4.5" />
          <path d="M54 34 Q46 18 38 22 M66 34 Q74 18 82 22" fill="none" stroke={STROKE} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="55" cy="54" r="3.5" fill={STROKE} />
          <circle cx="65" cy="54" r="3.5" fill={STROKE} />
          <path d="M56 63 Q60 67 64 63" fill="none" stroke={STROKE} strokeWidth="3" strokeLinecap="round" />
        </g>
      )}

      {artId === 'sheep' && (
        <g>
          <circle cx="38" cy="54" r="18" fill="#ffffff" stroke={STROKE} strokeWidth="4" />
          <circle cx="82" cy="54" r="18" fill="#ffffff" stroke={STROKE} strokeWidth="4" />
          <circle cx="42" cy="80" r="18" fill="#ffffff" stroke={STROKE} strokeWidth="4" />
          <circle cx="78" cy="80" r="18" fill="#ffffff" stroke={STROKE} strokeWidth="4" />
          <circle cx="60" cy="44" r="20" fill="#ffffff" stroke={STROKE} strokeWidth="4" />
          <circle cx="60" cy="68" r="24" fill="#fff7ed" stroke={STROKE} strokeWidth="4" />
          <circle cx="50" cy="66" r="4.5" fill={STROKE} />
          <circle cx="70" cy="66" r="4.5" fill={STROKE} />
          <ellipse cx="44" cy="74" rx="4.5" ry="2.8" fill="#fda4af" />
          <ellipse cx="76" cy="74" rx="4.5" ry="2.8" fill="#fda4af" />
          <path d="M55 75 Q60 80 65 75" fill="none" stroke={STROKE} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )}

      {artId === 'rabbit' && (
        <g>
          <ellipse cx="44" cy="30" rx="10" ry="24" transform="rotate(-10 44 30)" fill="#fff1f2" stroke={STROKE} strokeWidth="4.5" />
          <ellipse cx="76" cy="30" rx="10" ry="24" transform="rotate(10 76 30)" fill="#fff1f2" stroke={STROKE} strokeWidth="4.5" />
          <ellipse cx="44" cy="32" rx="4.5" ry="14" transform="rotate(-10 44 32)" fill="#fda4af" />
          <ellipse cx="76" cy="32" rx="4.5" ry="14" transform="rotate(10 76 32)" fill="#fda4af" />
          <circle cx="60" cy="72" r="31" fill="#ffffff" stroke={STROKE} strokeWidth="4.5" />
          <circle cx="48" cy="68" r="5" fill={STROKE} />
          <circle cx="72" cy="68" r="5" fill={STROKE} />
          <circle cx="46.5" cy="66.5" r="1.8" fill="#fff" />
          <circle cx="70.5" cy="66.5" r="1.8" fill="#fff" />
          <ellipse cx="60" cy="76" rx="4.5" ry="3" fill="#fb7185" />
          <path d="M53 83 Q60 88 67 83" fill="none" stroke={STROKE} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )}

      {artId === 'fox' && (
        <g>
          <path d="M26 52 L34 18 L54 40 Z" fill="#f97316" stroke={STROKE} strokeWidth="4.5" strokeLinejoin="round" />
          <path d="M94 52 L86 18 L66 40 Z" fill="#f97316" stroke={STROKE} strokeWidth="4.5" strokeLinejoin="round" />
          <ellipse cx="60" cy="70" rx="34" ry="30" fill="#fb923c" stroke={STROKE} strokeWidth="4.5" />
          <path d="M30 74 Q60 98 90 74 Q78 98 60 100 Q42 98 30 74 Z" fill="#fff7ed" />
          <circle cx="46" cy="66" r="5" fill={STROKE} />
          <circle cx="74" cy="66" r="5" fill={STROKE} />
          <polygon points="56,76 64,76 60,82" fill={STROKE} />
        </g>
      )}

      {artId === 'squirrel' && (
        <g>
          <path d="M84 90 C112 86, 114 42, 88 38 C76 36, 72 52, 82 58" fill="#ea580c" stroke={STROKE} strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="38" cy="40" r="10" fill="#c2410c" stroke={STROKE} strokeWidth="4" />
          <circle cx="72" cy="40" r="10" fill="#c2410c" stroke={STROKE} strokeWidth="4" />
          <circle cx="55" cy="70" r="30" fill="#f59e0b" stroke={STROKE} strokeWidth="4.5" />
          <ellipse cx="55" cy="80" rx="18" ry="13" fill="#fef3c7" />
          <circle cx="44" cy="66" r="4.8" fill={STROKE} />
          <circle cx="66" cy="66" r="4.8" fill={STROKE} />
          <path d="M49 78 Q55 83 61 78" fill="none" stroke={STROKE} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )}

      {artId === 'bear' && (
        <g>
          <circle cx="33" cy="36" r="13" fill="#b45309" stroke={STROKE} strokeWidth="4.5" />
          <circle cx="87" cy="36" r="13" fill="#b45309" stroke={STROKE} strokeWidth="4.5" />
          <circle cx="33" cy="36" r="6" fill="#fde68a" />
          <circle cx="87" cy="36" r="6" fill="#fde68a" />
          <circle cx="60" cy="68" r="33" fill="#d97706" stroke={STROKE} strokeWidth="4.5" />
          <ellipse cx="60" cy="78" rx="18" ry="14" fill="#fef3c7" stroke={STROKE} strokeWidth="3" />
          <circle cx="46" cy="62" r="5" fill={STROKE} />
          <circle cx="74" cy="62" r="5" fill={STROKE} />
          <circle cx="44.5" cy="60.5" r="1.8" fill="#fff" />
          <circle cx="72.5" cy="60.5" r="1.8" fill="#fff" />
          <ellipse cx="60" cy="74" rx="5.5" ry="4" fill={STROKE} />
          <path d="M53 83 Q60 88 67 83" fill="none" stroke={STROKE} strokeWidth="3.5" strokeLinecap="round" />
          {/* 赤いぼうけんスカーフ */}
          <path d="M34 94 Q60 105 86 94 L80 104 Q60 112 40 104 Z" fill="#ef4444" stroke={STROKE} strokeWidth="3.5" />
        </g>
      )}

      {artId === 'crab' && (
        <g>
          <circle cx="26" cy="40" r="14" fill="#ef4444" stroke={STROKE} strokeWidth="4.5" />
          <circle cx="94" cy="40" r="14" fill="#ef4444" stroke={STROKE} strokeWidth="4.5" />
          <path d="M24 28 L34 38 M96 28 L86 38" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="60" cy="72" rx="34" ry="25" fill="#f87171" stroke={STROKE} strokeWidth="4.5" />
          <circle cx="46" cy="66" r="5.5" fill={STROKE} />
          <circle cx="74" cy="66" r="5.5" fill={STROKE} />
          <circle cx="44.5" cy="64.5" r="2" fill="#fff" />
          <circle cx="72.5" cy="64.5" r="2" fill="#fff" />
          <path d="M50 79 Q60 86 70 79" fill="none" stroke={STROKE} strokeWidth="4" strokeLinecap="round" />
        </g>
      )}

      {artId === 'puffer' && (
        <g>
          <circle cx="60" cy="64" r="34" fill="#38bdf8" stroke={STROKE} strokeWidth="4.5" />
          <ellipse cx="60" cy="76" rx="26" ry="18" fill="#e0f2fe" />
          <polygon points="18,64 28,56 28,72" fill="#fbbf24" stroke={STROKE} strokeWidth="3.5" />
          <polygon points="102,64 92,56 92,72" fill="#fbbf24" stroke={STROKE} strokeWidth="3.5" />
          <circle cx="46" cy="58" r="5.5" fill={STROKE} />
          <circle cx="74" cy="58" r="5.5" fill={STROKE} />
          <circle cx="60" cy="72" r="5" fill="#f472b6" stroke={STROKE} strokeWidth="3" />
        </g>
      )}

      {artId === 'kraken' && (
        <g>
          {/* 足 */}
          <path d="M30 82 Q22 100 36 102 M48 88 Q44 104 54 104 M72 88 Q76 104 66 104 M90 82 Q98 100 84 102" fill="none" stroke="#8b5cf6" strokeWidth="11" strokeLinecap="round" />
          <path d="M30 82 Q22 100 36 102 M48 88 Q44 104 54 104 M72 88 Q76 104 66 104 M90 82 Q98 100 84 102" fill="none" stroke={STROKE} strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="60" cy="56" rx="34" ry="32" fill="#a855f7" stroke={STROKE} strokeWidth="4.5" />
          <ellipse cx="44" cy="40" rx="10" ry="6" transform="rotate(-24 44 40)" fill="rgba(255,255,255,0.4)" />
          <circle cx="46" cy="58" r="6" fill="#ffffff" stroke={STROKE} strokeWidth="3" />
          <circle cx="74" cy="58" r="6" fill="#ffffff" stroke={STROKE} strokeWidth="3" />
          <circle cx="46" cy="59" r="3" fill={STROKE} />
          <circle cx="74" cy="59" r="3" fill={STROKE} />
          <path d="M51 72 Q60 79 69 72" fill="none" stroke={STROKE} strokeWidth="4" strokeLinecap="round" />
          <path d="M43 27 L47 13 L56 21 L60 11 L64 21 L73 13 L77 27 Z" fill="#fbbf24" stroke={STROKE} strokeWidth="3.5" strokeLinejoin="round" />
        </g>
      )}

      {artId === 'dolphin' && (
        <g>
          <path d="M22 72 C24 38, 52 24, 78 36 C94 44, 102 64, 96 80 C88 94, 52 98, 30 88 Z" fill="#0ea5e9" stroke={STROKE} strokeWidth="4.5" strokeLinejoin="round" />
          <path d="M34 80 C48 88, 76 86, 86 76 C72 72, 48 70, 34 80 Z" fill="#e0f2fe" />
          <path d="M56 30 L68 14 L72 34 Z" fill="#0284c7" stroke={STROKE} strokeWidth="4" strokeLinejoin="round" />
          <circle cx="46" cy="58" r="5" fill={STROKE} />
          <circle cx="44.5" cy="56.5" r="1.8" fill="#fff" />
          <path d="M34 68 Q42 74 52 70" fill="none" stroke={STROKE} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )}

      {(artId === 'dino' || artId === 'tricera') && (
        <g>
          {/* 背びれ */}
          <polygon points="74,26 88,20 84,36" fill="#fbbf24" stroke={STROKE} strokeWidth="3.5" />
          <polygon points="84,42 98,38 92,54" fill="#fbbf24" stroke={STROKE} strokeWidth="3.5" />
          {/* 体と頭 */}
          <path
            d="M32 94 C28 66, 30 30, 60 28 C84 26, 94 46, 92 78 C91 94, 78 102, 58 102 C40 102, 34 98, 32 94 Z"
            fill={artId === 'dino' ? '#f97316' : '#10b981'}
            stroke={STROKE}
            strokeWidth="4.5"
          />
          <ellipse cx="52" cy="84" rx="18" ry="14" fill="#fef3c7" />
          <circle cx="46" cy="52" r="6" fill="#ffffff" stroke={STROKE} strokeWidth="3" />
          <circle cx="72" cy="52" r="6" fill="#ffffff" stroke={STROKE} strokeWidth="3" />
          <circle cx="46" cy="53" r="3" fill={STROKE} />
          <circle cx="72" cy="53" r="3" fill={STROKE} />
          <path d="M44 68 Q58 76 74 68" fill="none" stroke={STROKE} strokeWidth="4" strokeLinecap="round" />
          <polygon points="50,70 54,76 58,70" fill="#ffffff" stroke={STROKE} strokeWidth="2" />
          <polygon points="62,70 66,76 70,70" fill="#ffffff" stroke={STROKE} strokeWidth="2" />
        </g>
      )}

      {artId === 'flame' && (
        <g>
          <path d="M60 16 C82 36, 96 58, 92 80 C88 96, 76 102, 60 102 C44 102, 32 96, 28 80 C24 58, 38 36, 60 16 Z" fill="#f97316" stroke={STROKE} strokeWidth="4.5" strokeLinejoin="round" />
          <path d="M60 40 C74 54, 80 68, 76 82 C73 92, 67 96, 60 96 C53 96, 47 92, 44 82 C40 68, 46 54, 60 40 Z" fill="#fde047" />
          <circle cx="49" cy="70" r="4.8" fill={STROKE} />
          <circle cx="71" cy="70" r="4.8" fill={STROKE} />
          <path d="M54 81 Q60 86 66 81" fill="none" stroke={STROKE} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )}

      {(artId === 'ghost' || artId === 'dust' || artId === 'imp') && (
        <g>
          <path
            d="M28 96 L28 56 C28 32, 44 20, 60 20 C76 20, 92 32, 92 56 L92 96 L78 86 L66 96 L54 86 L42 96 Z"
            fill={artId === 'ghost' ? '#f8fafc' : artId === 'imp' ? '#c084fc' : '#e2e8f0'}
            stroke={STROKE}
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          <circle cx="48" cy="56" r="5.5" fill={STROKE} />
          <circle cx="72" cy="56" r="5.5" fill={STROKE} />
          <ellipse cx="38" cy="66" rx="5" ry="3" fill="#f472b6" opacity="0.65" />
          <ellipse cx="82" cy="66" rx="5" ry="3" fill="#f472b6" opacity="0.65" />
          <ellipse cx="60" cy="69" rx="7" ry="6" fill="#fb7185" stroke={STROKE} strokeWidth="3" />
        </g>
      )}

      {artId === 'star' && (
        <g>
          <polygon
            points="60,16 73,44 104,48 81,68 87,98 60,83 33,98 39,68 16,48 47,44"
            fill="#fde047"
            stroke={STROKE}
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          <circle cx="50" cy="58" r="4.8" fill={STROKE} />
          <circle cx="70" cy="58" r="4.8" fill={STROKE} />
          <path d="M54 69 Q60 74 66 69" fill="none" stroke={STROKE} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )}

      {(artId === 'knight' || artId === 'spark') && (
        <g>
          <rect x="30" y="34" width="60" height="62" rx="18" fill={artId === 'spark' ? '#38bdf8' : '#94a3b8'} stroke={STROKE} strokeWidth="4.5" />
          <rect x="40" y="48" width="40" height="22" rx="9" fill="#1e293b" />
          <circle cx="51" cy="59" r="5" fill="#38bdf8" />
          <circle cx="69" cy="59" r="5" fill="#38bdf8" />
          <path d="M60 18 L60 34" stroke={STROKE} strokeWidth="5" strokeLinecap="round" />
          <circle cx="60" cy="16" r="6" fill="#fbbf24" stroke={STROKE} strokeWidth="3.5" />
        </g>
      )}

      {artId === 'dragon' && (
        <g>
          {/* つばさ */}
          <path d="M28 66 L10 42 L34 46 Z" fill="#f59e0b" stroke={STROKE} strokeWidth="4" strokeLinejoin="round" />
          <path d="M92 66 L110 42 L86 46 Z" fill="#f59e0b" stroke={STROKE} strokeWidth="4" strokeLinejoin="round" />
          {/* ツノ */}
          <path d="M40 34 L30 14 L50 28 Z" fill="#fde047" stroke={STROKE} strokeWidth="4" strokeLinejoin="round" />
          <path d="M80 34 L90 14 L70 28 Z" fill="#fde047" stroke={STROKE} strokeWidth="4" strokeLinejoin="round" />
          {/* 本体 */}
          <circle cx="60" cy="68" r="33" fill="#ef4444" stroke={STROKE} strokeWidth="4.5" />
          <ellipse cx="60" cy="82" rx="20" ry="14" fill="#fef08a" />
          <circle cx="47" cy="60" r="6" fill="#ffffff" stroke={STROKE} strokeWidth="3" />
          <circle cx="73" cy="60" r="6" fill="#ffffff" stroke={STROKE} strokeWidth="3" />
          <circle cx="47" cy="61" r="3" fill={STROKE} />
          <circle cx="73" cy="61" r="3" fill={STROKE} />
          <path d="M48 76 Q60 84 72 76" fill="none" stroke={STROKE} strokeWidth="4" strokeLinecap="round" />
          {/* 王冠 */}
          <path d="M45 34 L48 20 L56 28 L60 18 L64 28 L72 20 L75 34 Z" fill="#fbbf24" stroke={STROKE} strokeWidth="3.5" strokeLinejoin="round" />
        </g>
      )}
    </svg>
  );
};

interface HeroArtProps {
  color: string;
  weaponId?: WeaponId;
  size?: number;
  className?: string;
}

/**
 * オリジナルSVG ぼうけん勇者キャラ（装備している武器が手に反映される！）
 */
export const HeroArt: React.FC<HeroArtProps> = ({
  color,
  weaponId = 'wand',
  size = 86,
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      className={`game-art-svg ${className}`}
      aria-hidden="true"
    >
      <ellipse cx="60" cy="106" rx="30" ry="7.5" fill="rgba(35,48,70,0.16)" />
      {/* マント */}
      <path d="M34 74 L22 98 L96 98 L86 74 Z" fill={color} stroke={STROKE} strokeWidth="4.5" strokeLinejoin="round" />
      {/* からだ */}
      <rect x="40" y="72" width="40" height="28" rx="12" fill="#ffffff" stroke={STROKE} strokeWidth="4.5" />
      {/* 頭 */}
      <circle cx="60" cy="54" r="26" fill="#ffe4c4" stroke={STROKE} strokeWidth="4.5" />
      {/* ぼうけんキャップ */}
      <path d="M32 48 C34 24, 86 24, 88 48 Z" fill={color} stroke={STROKE} strokeWidth="4.5" strokeLinejoin="round" />
      <rect x="28" y="44" width="64" height="9" rx="4.5" fill="#fbbf24" stroke={STROKE} strokeWidth="4" />
      {/* 目・ほっぺ・にっこり */}
      <circle cx="50" cy="58" r="4.2" fill={STROKE} />
      <circle cx="70" cy="58" r="4.2" fill={STROKE} />
      <circle cx="48.8" cy="56.8" r="1.5" fill="#ffffff" />
      <circle cx="68.8" cy="56.8" r="1.5" fill="#ffffff" />
      <ellipse cx="42" cy="65" rx="4.2" ry="2.4" fill="#fb7185" opacity="0.6" />
      <ellipse cx="78" cy="65" rx="4.2" ry="2.4" fill="#fb7185" opacity="0.6" />
      <path d="M54 67 Q60 72 66 67" fill="none" stroke={STROKE} strokeWidth="3.5" strokeLinecap="round" />

      {/* 装備武器 */}
      {weaponId === 'wand' && (
        <g>
          <path d="M88 76 L105 54" stroke="#f59e0b" strokeWidth="7" strokeLinecap="round" />
          <path d="M88 76 L105 54" stroke={STROKE} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="107" cy="52" r="7" fill="#fde047" stroke={STROKE} strokeWidth="3" />
        </g>
      )}
      {weaponId === 'blaster' && (
        <g>
          <rect x="86" y="64" width="26" height="14" rx="5" fill="#0ea5e9" stroke={STROKE} strokeWidth="3.5" />
          <rect x="106" y="67" width="8" height="8" rx="3" fill="#bae6fd" stroke={STROKE} strokeWidth="2.5" />
          <circle cx="96" cy="71" r="3" fill="#fef08a" />
        </g>
      )}
      {weaponId === 'flame-sword' && (
        <g>
          <path d="M88 80 L110 42 L114 54 L94 84 Z" fill="#ef4444" stroke={STROKE} strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M95 72 L109 48" stroke="#fde047" strokeWidth="3" strokeLinecap="round" />
          <path d="M84 74 L96 84" stroke="#fbbf24" strokeWidth="5" strokeLinecap="round" />
        </g>
      )}
      {weaponId === 'rainbow-cannon' && (
        <g>
          <rect x="84" y="60" width="28" height="18" rx="8" fill="#a855f7" stroke={STROKE} strokeWidth="3.5" />
          <rect x="90" y="64" width="14" height="4" rx="2" fill="#38bdf8" />
          <rect x="90" y="70" width="14" height="4" rx="2" fill="#fde047" />
          <polygon points="114,56 116,62 122,64 116,66 114,72 112,66 106,64 112,62" fill="#fde047" />
        </g>
      )}
    </svg>
  );
};

interface TreasureChestArtProps {
  opened: boolean;
  size?: number;
}

export const TreasureChestArt: React.FC<TreasureChestArtProps> = ({
  opened,
  size = 112,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      className="game-art-svg"
      aria-hidden="true"
    >
      <ellipse cx="60" cy="105" rx="38" ry="8" fill="rgba(35,48,70,0.16)" />
      {opened && (
        <g>
          <polygon points="32,54 16,12 104,12 88,54" fill="rgba(253, 224, 71, 0.42)" />
          <circle cx="44" cy="36" r="8" fill="#fbbf24" stroke={STROKE} strokeWidth="3" />
          <circle cx="60" cy="26" r="9" fill="#fde047" stroke={STROKE} strokeWidth="3" />
          <circle cx="77" cy="37" r="8" fill="#fbbf24" stroke={STROKE} strokeWidth="3" />
        </g>
      )}
      {/* ふた */}
      <path
        d={opened ? 'M22 48 C24 22, 96 22, 98 48 Z' : 'M22 58 C24 32, 96 32, 98 58 Z'}
        fill="#d97706"
        stroke={STROKE}
        strokeWidth="4.5"
        strokeLinejoin="round"
      />
      {/* 本体 */}
      <rect x="22" y="56" width="76" height="44" rx="10" fill="#b45309" stroke={STROKE} strokeWidth="4.5" />
      {/* 黄金の金具 */}
      <rect x="22" y="54" width="76" height="10" fill="#fbbf24" stroke={STROKE} strokeWidth="3.5" />
      <rect x="52" y="50" width="16" height="20" rx="5" fill="#fde047" stroke={STROKE} strokeWidth="3.5" />
      <circle cx="60" cy="60" r="3" fill={STROKE} />
    </svg>
  );
};
