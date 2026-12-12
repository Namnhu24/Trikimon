import React from 'react';
import { TYPE_COLORS, TYPE_LABELS } from '../data/gameData';
import { CreatureType } from '../types/game';

interface TypeBadgesProps {
  types: CreatureType[];
  size?: 'xs' | 'sm';
  align?: 'start' | 'end';
}

/** Hiển thị 1-2 chip tộc hệ có màu riêng cho từng hệ. */
export const TypeBadges: React.FC<TypeBadgesProps> = ({
  types,
  size = 'sm',
  align = 'start',
}) => (
  <span
    className={`inline-flex flex-wrap items-center gap-1 ${
      align === 'end' ? 'justify-end' : ''
    }`}
  >
    {types.map((t) => (
      <span
        key={t}
        title={`Hệ ${TYPE_LABELS[t]}`}
        className={`rounded font-semibold leading-none border border-black/30 ${
          size === 'xs' ? 'px-1 py-[2px] text-[9px]' : 'px-1.5 py-0.5 text-[10px]'
        }`}
        style={{ backgroundColor: TYPE_COLORS[t].bg, color: TYPE_COLORS[t].text }}
      >
        {TYPE_LABELS[t]}
      </span>
    ))}
  </span>
);
