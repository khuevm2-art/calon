import { Clock, Pause, Volume2, VolumeX, Zap } from 'lucide-react';
import { SPECIES_DEFS } from '../game/species';
import { HudSnapshot } from '../types/game';
import { AvatarIconCanvas, SpeciesIconCanvas } from './FishIconCanvas';

interface GameHUDProps {
  hud: HudSnapshot;
  muted: boolean;
  onToggleMute: () => void;
  onPause: () => void;
  onDash: () => void;
}

function formatTime(totalSeconds: number): string {
  const s = Math.max(0, Math.ceil(totalSeconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function GameHUD({
  hud,
  muted,
  onToggleMute,
  onPause,
  onDash,
}: GameHUDProps) {
  const growthPct = Math.min(100, (hud.growth / Math.max(1, hud.maxGrowth)) * 100);
  const [m1, m2] = hud.stageMarkers;

  // Pick up to 4 representative species from stage pool for the diet strip
  const dietIcons = hud.allStageSpecies.slice(0, 4);

  return (
    <>
      {/* Top Feeding-Frenzy style arcade HUD bar */}
      <header className="relative z-20 w-full bg-gradient-to-b from-[#1e6a78] via-[#185663] to-[#113f4a] border-b-[3px] border-[#0a252d] shadow-lg px-3 py-1.5 sm:px-5">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-3">
          {/* Left Zone: MENU + Diet Strip + GROWTH bar */}
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onPause}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0d323b] hover:bg-[#134652] text-amber-300 font-display font-bold text-sm tracking-wide border border-cyan-300/25 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                title="Tạm dừng (Esc / P)"
              >
                <Pause className="w-3.5 h-3.5" />
                <span>MENU</span>
              </button>
              <button
                type="button"
                onClick={onToggleMute}
                aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
                className="p-2 rounded-lg bg-[#0d323b] hover:bg-[#134652] text-cyan-100 border border-cyan-300/20 transition-colors cursor-pointer shrink-0"
              >
                {muted ? (
                  <VolumeX className="w-4 h-4 text-rose-300" />
                ) : (
                  <Volume2 className="w-4 h-4 text-cyan-200" />
                )}
              </button>
            </div>

            <div className="flex flex-col gap-1 min-w-[170px] sm:min-w-[270px]">
              {/* Fish Diet Strip (unlocked vs locked species like Image 1 & 4) */}
              <div className="flex items-center gap-2">
                {dietIcons.map((speciesId) => {
                  const unlocked = hud.edibleSpecies.includes(speciesId);
                  return (
                    <div
                      key={speciesId}
                      title={`${SPECIES_DEFS[speciesId].nameVi}${unlocked ? ' (Ăn được)' : ' (Cần lớn hơn)'}`}
                      className="flex items-center justify-center"
                    >
                      <SpeciesIconCanvas
                        species={speciesId}
                        locked={!unlocked}
                        size={34}
                      />
                    </div>
                  );
                })}
              </div>

              {/* GROWTH bar with 2 red triangular stage markers */}
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-[11px] sm:text-xs text-amber-200 tracking-wide whitespace-nowrap shrink-0">
                  GROWTH
                </span>
                <div className="relative flex-1 h-3.5 bg-[#081f26] border-2 border-[#051419] rounded-sm overflow-visible">
                  <div
                    className="h-full bg-gradient-to-r from-amber-400 via-yellow-300 to-lime-300 transition-[width] duration-150"
                    style={{ width: `${growthPct}%` }}
                  />
                  {/* Red triangle markers */}
                  <div
                    className="absolute -bottom-1.5 -translate-x-1/2 w-0 h-0 border-l-[5px] border-r-[5px] border-b-[7px] border-l-transparent border-r-transparent border-b-red-500"
                    style={{ left: `${m1 * 100}%` }}
                  />
                  <div
                    className="absolute -bottom-1.5 -translate-x-1/2 w-0 h-0 border-l-[5px] border-r-[5px] border-b-[7px] border-l-transparent border-r-transparent border-b-red-500"
                    style={{ left: `${m2 * 100}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Center Zone: FRENZY! active banner */}
          <div className="hidden md:flex flex-col items-center justify-center min-w-[140px]">
            {hud.frenzyActive ? (
              <div className="flex flex-col items-center">
                <span className="animate-frenzy font-display font-bold text-2xl leading-none tracking-wider text-red-500 drop-shadow-[0_2px_0_#fde047]">
                  FRENZY!
                </span>
                <div className="w-24 h-1 bg-black/40 rounded-full mt-1 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-400 to-red-500"
                    style={{ width: `${hud.frenzyProgress * 100}%` }}
                  />
                </div>
              </div>
            ) : (
              <span className="text-xs font-medium text-cyan-100/75 whitespace-nowrap">
                Cấp {hud.playerTier}/4 · Ăn nhanh để Frenzy
              </span>
            )}
          </div>

          {/* Right Zone: SCORE + Multiplier + ABILITY + Lives */}
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <div className="flex flex-col items-end gap-1">
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline font-display font-bold text-xs text-amber-200 tracking-wide">
                  SCORE
                </span>
                <div className="px-2.5 py-0.5 bg-[#07181d] border border-cyan-300/20 rounded text-right min-w-[88px] sm:min-w-[112px]">
                  <span className="font-score font-bold text-base sm:text-lg text-white leading-none">
                    {hud.score.toLocaleString('vi-VN')}
                  </span>
                </div>
                <span
                  className={`font-display font-bold text-lg sm:text-xl leading-none drop-shadow-[0_2px_0_rgba(0,0,0,0.8)] ${
                    hud.multiplier >= 5
                      ? 'text-yellow-300'
                      : hud.multiplier >= 2
                        ? 'text-lime-400'
                        : 'text-slate-300'
                  }`}
                >
                  {hud.multiplier}X
                </span>
              </div>

              {/* ABILITY bar & Lives */}
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onDash}
                  disabled={hud.ability < 22}
                  title="Tăng tốc (Space / Click)"
                  className="flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <span className="hidden sm:inline font-display font-bold text-[11px] text-amber-200 tracking-wide">
                    ABILITY
                  </span>
                  <Zap
                    className={`w-3.5 h-3.5 sm:hidden ${
                      hud.ability >= 22 ? 'text-yellow-300' : 'text-slate-400'
                    }`}
                  />
                  <div className="w-20 sm:w-28 h-3 bg-[#081f26] border-2 border-[#051419] rounded-sm overflow-hidden">
                    <div
                      className={`h-full transition-[width] duration-100 ${
                        hud.dashActive
                          ? 'bg-cyan-300'
                          : hud.ability >= 22
                            ? 'bg-amber-300'
                            : 'bg-amber-600/60'
                      }`}
                      style={{ width: `${Math.min(100, hud.ability)}%` }}
                    />
                  </div>
                </button>

                <div className="flex items-center gap-1 bg-[#07181d] border border-cyan-300/20 rounded px-2 py-0.5">
                  <AvatarIconCanvas avatar={hud.avatar} size={22} />
                  <span className="font-score font-bold text-xs sm:text-sm text-white">
                    ×{hud.lives}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile FRENZY indicator + Bottom Timer (like Image 4) */}
      {hud.frenzyActive && (
        <div className="md:hidden pointer-events-none fixed top-16 left-1/2 -translate-x-1/2 z-20">
          <span className="animate-frenzy font-display font-bold text-xl text-red-500 drop-shadow-[0_2px_0_#fde047]">
            FRENZY! {hud.multiplier}X
          </span>
        </div>
      )}

      {hud.timeLeftSec !== null && (
        <div className="pointer-events-none fixed bottom-3 left-1/2 -translate-x-1/2 z-20">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-slate-950/75 border border-cyan-200/20 text-white shadow">
            <Clock className="w-3.5 h-3.5 text-cyan-300" />
            <span
              className={`font-score font-bold text-sm ${
                hud.timeLeftSec <= 30 ? 'text-rose-400' : 'text-white'
              }`}
            >
              {formatTime(hud.timeLeftSec)}
            </span>
          </div>
        </div>
      )}
    </>
  );
}
