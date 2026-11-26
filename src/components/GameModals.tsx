import { ArrowRight, Home, Play, RotateCcw, Trophy } from 'lucide-react';
import { getStageById, STAGES } from '../game/species';
import { GameState, HudSnapshot } from '../types/game';

interface GameModalsProps {
  gameState: GameState;
  hud: HudSnapshot;
  onResume: () => void;
  onRestart: () => void;
  onNextStage: () => void;
  onGoTitle: () => void;
}

export function GameModals({
  gameState,
  hud,
  onResume,
  onRestart,
  onNextStage,
  onGoTitle,
}: GameModalsProps) {
  if (gameState !== 'PAUSED' && gameState !== 'ROUND_SUMMARY' && gameState !== 'GAME_OVER') {
    return null;
  }

  const stage = getStageById(hud.stageId);
  const currentIdx = STAGES.findIndex((s) => s.id === hud.stageId);
  const hasNextStage = currentIdx >= 0 && currentIdx < STAGES.length - 1;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
      <div className="w-full max-w-md bg-[#082238] border border-cyan-300/30 rounded-2xl shadow-2xl p-6 text-slate-100">
        {gameState === 'PAUSED' && (
          <>
            <h2 className="font-display font-bold text-2xl text-amber-300 text-center">
              Tạm Dừng
            </h2>
            <p className="text-sm text-cyan-100/80 text-center mt-1">
              {stage.numberLabel} · {stage.nameVi}
            </p>

            <div className="grid grid-cols-2 gap-3 my-5 text-center">
              <div className="p-3 rounded-xl bg-slate-950/50 border border-white/10">
                <div className="text-xs text-slate-400">Điểm hiện tại</div>
                <div className="font-score font-bold text-lg text-white mt-0.5">
                  {hud.score.toLocaleString('vi-VN')}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/50 border border-white/10">
                <div className="text-xs text-slate-400">Cá đã ăn</div>
                <div className="font-score font-bold text-lg text-cyan-300 mt-0.5">
                  {hud.fishEaten}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onResume}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 hover:from-amber-200 hover:to-amber-400 text-slate-950 font-display font-bold text-base flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-slate-950" />
                <span>Tiếp Tục Chơi</span>
              </button>
              <button
                type="button"
                onClick={onRestart}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm flex items-center justify-center gap-2 border border-white/10 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Chơi Lại Màn Này</span>
              </button>
              <button
                type="button"
                onClick={onGoTitle}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-semibold text-sm flex items-center justify-center gap-2 border border-white/10 cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>Về Màn Hình Chính</span>
              </button>
            </div>
          </>
        )}

        {gameState === 'ROUND_SUMMARY' && (
          <>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-300 mb-3">
                <Trophy className="w-6 h-6" />
              </div>
              <h2 className="font-display font-bold text-2xl text-amber-300">
                Hoàn Thành {stage.numberLabel}!
              </h2>
              <p className="text-sm text-cyan-100/80 mt-1">
                Bạn đã thống trị {stage.nameVi}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 my-5 text-center">
              <div className="p-3 rounded-xl bg-slate-950/50 border border-white/10">
                <div className="text-xs text-slate-400">Tổng điểm</div>
                <div className="font-score font-bold text-base text-amber-300 mt-0.5">
                  {hud.score.toLocaleString('vi-VN')}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/50 border border-white/10">
                <div className="text-xs text-slate-400">Cá đã ăn</div>
                <div className="font-score font-bold text-base text-white mt-0.5">
                  {hud.fishEaten}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/50 border border-white/10">
                <div className="text-xs text-slate-400">Ngọc trai</div>
                <div className="font-score font-bold text-base text-cyan-300 mt-0.5">
                  {hud.pearlsCollected}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              {hasNextStage && (
                <button
                  type="button"
                  onClick={onNextStage}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-b from-emerald-400 to-emerald-600 hover:from-emerald-300 hover:to-emerald-500 text-slate-950 font-display font-bold text-base flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Màn Tiếp Theo</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={onRestart}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm flex items-center justify-center gap-2 border border-white/10 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Chơi Lại</span>
              </button>
              <button
                type="button"
                onClick={onGoTitle}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-semibold text-sm flex items-center justify-center gap-2 border border-white/10 cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>Chọn Màn Khác</span>
              </button>
            </div>
          </>
        )}

        {gameState === 'GAME_OVER' && (
          <>
            <h2 className="font-display font-bold text-2xl text-rose-400 text-center">
              Trò Chơi Kết Thúc
            </h2>
            <p className="text-sm text-cyan-100/80 text-center mt-1">
              {hud.timeLeftSec === 0
                ? 'Hết thời gian chinh phục vùng biển!'
                : 'Bạn đã hết mạng trong đại dương.'}
            </p>

            <div className="grid grid-cols-2 gap-3 my-5 text-center">
              <div className="p-3 rounded-xl bg-slate-950/50 border border-white/10">
                <div className="text-xs text-slate-400">Điểm của bạn</div>
                <div className="font-score font-bold text-lg text-white mt-0.5">
                  {hud.score.toLocaleString('vi-VN')}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/50 border border-amber-400/20">
                <div className="text-xs text-slate-400">Kỷ lục cao nhất</div>
                <div className="font-score font-bold text-lg text-amber-300 mt-0.5">
                  {hud.highScore.toLocaleString('vi-VN')}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onRestart}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-b from-amber-300 to-amber-500 hover:from-amber-200 hover:to-amber-400 text-slate-950 font-display font-bold text-base flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Chơi Lại</span>
              </button>
              <button
                type="button"
                onClick={onGoTitle}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-semibold text-sm flex items-center justify-center gap-2 border border-white/10 cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>Về Màn Hình Chính</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
