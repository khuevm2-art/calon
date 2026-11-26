import { useEffect, useRef } from 'react';
import { drawAvatarThumbnail, drawSpeciesThumbnail } from '../game/fishRenderer';
import { PlayerAvatarId, SpeciesId } from '../types/game';

interface SpeciesIconProps {
  species: SpeciesId;
  locked?: boolean;
  size?: number;
  className?: string;
}

export function SpeciesIconCanvas({
  species,
  locked = false,
  size = 40,
  className = '',
}: SpeciesIconProps) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (ref.current) {
      drawSpeciesThumbnail(ref.current, species, locked);
    }
  }, [species, locked, size]);

  return (
    <canvas
      ref={ref}
      width={size * 2}
      height={Math.round(size * 1.4)}
      style={{ width: size, height: Math.round(size * 0.7) }}
      className={className}
    />
  );
}

interface AvatarIconProps {
  avatar: PlayerAvatarId;
  size?: number;
  className?: string;
}

export function AvatarIconCanvas({
  avatar,
  size = 44,
  className = '',
}: AvatarIconProps) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (ref.current) {
      drawAvatarThumbnail(ref.current, avatar);
    }
  }, [avatar, size]);

  return (
    <canvas
      ref={ref}
      width={size * 2}
      height={Math.round(size * 1.5)}
      style={{ width: size, height: Math.round(size * 0.75) }}
      className={className}
    />
  );
}
