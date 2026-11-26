import { Play, Trophy, Volume2, VolumeX } from 'lucide-react';
import { PLAYER_AVATARS, SPECIES_DEFS, STAGES } from '../game/species';
import { PlayerAvatarId, StageId } from '../types/game';
import { AvatarIconCanvas, SpeciesIconCanvas } from './FishIconCanvas';

interface TitleScreenProps {
  selectedStage: StageId;
  selectedAvatar: PlayerAvatarId;
  highScore: number;
  muted: boolean;
  onSelectStage: (id: StageId) => void;
  onSelectAvatar: (id: PlayerAvatarId) => void;
  onToggleMute: () => void;
  onStartGame: () => void;
}

export function TitleScreen({
  selectedStage,
  selectedAvatar,
  highScore,
  muted,
  onSelectStage,
  onSelectAvatar,
  onToggleMute,
  onStartGame,
}: TitleScreenProps) {
  const currentStage = STAGES.find((s) => s.id === selectedStage) ?? STAGES[0];

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 sm:p-6 bg-slate-950/45 backdrop-blur-[2px] overflow-y-auto">
      <div className="w-full max-w-4xl bg-[#071f33]/92 border border-cyan-300/25 rounded-2xl shadow-2xl p-5 sm:p-7 text-slate-100">
        {/* Header Row */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-cyan-200/15 pb-4">
          <div>
            <h1 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-amber-300 drop-shadow-[0_2px_0_rgba(0,0,0,0.6)]">
              Cá Lớn Nuốt Cá Bé
            </h1>
            <p className="text-sm text-cyan-100/80 mt-1">
              Săn mồi tiến hóa từ cá nhỏ đến bá chủ đại dương — tích chuỗi ăn nhanh để kích hoạt{' '}
              <span className="font-display font-bold text-rose-400">FRENZY!</span>
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-950/60 border border-amber-400/25">
              <Trophy className="w-4 h-4 text-amber-300" />
              <span className="text-xs text-slate-300">Kỷ lục:</span>
              <span className="font-score font-bold text-sm text-amber-300">
                {highScore.toLocaleString('vi-VN')}
              </span>
            </div>
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
              className="p-2.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 border border-cyan-300/20 transition-colors cursor-pointer"
            >
              {muted ? (
                <VolumeX className="w-4 h-4 text-rose-300" />
              ) : (
                <Volume2 className="w-4 h-4 text-cyan-200" />
              )}
            </button>
          </div>
        </div>

        {/* Selection Grid: Stages & Player Fish */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-5">
          {/* Stage Picker */}
          <div className="lg:col-span-7 flex flex-col gap-3">
            <h2 className="font-display font-semibold text-base text-cyan-200">
              1. Chọn Vùng Biển
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {STAGES.map((stage) => {
                const active = stage.id === selectedStage;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => onSelectStage(stage.id)}
                    className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                      active
                        ? 'bg-cyan-500/20 border-amber-300 shadow-[0_0_0_1px_rgba(252,211,77,0.4)]'
                        : 'bg-slate-900/55 border-cyan-200/15 hover:border-cyan-200/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-amber-300">
                        {stage.numberLabel}
                      </span>
                      <span className="text-xs text-cyan-200/70">
                        {stage.timeLimitSec ? `${Math.floor(stage.timeLimitSec / 60)}p${stage.timeLimitSec % 60 > 0 ? `${stage.timeLimitSec % 60}s` : ''}` : 'Không giới hạn'}
                      </span>
                    </div>
                    <div className="font-display font-bold text-base text-white mt-0.5">
                      {stage.nameVi}
                    </div>
                    <p className="text-xs text-slate-300 mt-1 line-clamp-2 leading-relaxed">
                      {stage.subtitleVi}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Stage Species Food Chain Preview */}
            <div className="mt-1 p-3 rounded-xl bg-slate-950/45 border border-cyan-200/10">
              <div className="text-xs font-medium text-cyan-200/80 mb-2">
                Sinh vật tại {currentStage.nameVi}:
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {currentStage.speciesPool.map((sp) => (
                  <div
                    key={sp}
                    className="flex items-center gap-1.5 text-xs text-slate-200"
                  >
                    <SpeciesIconCanvas species={sp} size={32} />
                    <span>{SPECIES_DEFS[sp].nameVi}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Avatar Picker & Controls */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-2.5">
              <h2 className="font-display font-semibold text-base text-cyan-200">
                2. Chọn Cá Của Bạn
              </h2>
              <div className="flex flex-col gap-2">
                {Object.values(PLAYER_AVATARS).map((av) => {
                  const active = av.id === selectedAvatar;
                  return (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => onSelectAvatar(av.id)}
                      className={`flex items-center gap-3 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-cyan-500/20 border-amber-300'
                          : 'bg-slate-900/55 border-cyan-200/15 hover:border-cyan-200/40'
                      }`}
                    >
                      <div className="shrink-0 bg-slate-950/50 rounded-lg p-1.5 border border-white/10">
                        <AvatarIconCanvas avatar={av.id} size={46} />
                      </div>
                      <div className="min-w-0">
                        <div className="font-display font-bold text-sm text-white">
                          {av.nameVi}
                        </div>
                        <div className="text-xs text-slate-300 mt-0.5">
                          {av.descVi}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Concise Rules + Play CTA */}
            <div className="flex flex-col gap-3">
              <div className="text-xs text-slate-300 leading-relaxed bg-slate-950/45 border border-cyan-200/10 rounded-xl p-3 space-y-1">
                <div>
                  <strong className="text-amber-300">Điều khiển:</strong> Di chuột / chạm để bơi, hoặc dùng phím mũi tên / WASD.
                </div>
                <div>
                  <strong className="text-amber-300">Lướt nhanh (ABILITY):</strong> Nhấn Chuột trái hoặc Space để tăng tốc ăn mồi &amp; né cá mập.
                </div>
                <div>
                  <strong className="text-amber-300">Mẹo cắn đuôi:</strong> Nhắm vòng tròn đỏ ở đuôi cá lớn để làm choáng và nhận +25 điểm!
                </div>
              </div>

              <button
                type="button"
                onClick={onStartGame}
                className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 hover:from-amber-200 hover:to-amber-400 text-slate-950 font-display font-bold text-lg tracking-wide shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2 transition-transform active:scale-[0.99] cursor-pointer whitespace-nowrap"
              >
                <Play className="w-5 h-5 fill-slate-950" />
                <span>Bắt Đầu Chơi</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
