import { useCallback, useEffect, useRef, useState } from 'react';
import { soundEngine } from './audio/soundEngine';
import { GameHUD } from './components/GameHUD';
import { GameModals } from './components/GameModals';
import { TitleScreen } from './components/TitleScreen';
import { OceanFrenzyEngine } from './game/engine';
import { getStageById, STAGES } from './game/species';
import { GameState, HudSnapshot, PlayerAvatarId, StageId } from './types/game';

export default function App() {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [selectedStage, setSelectedStage] = useState<StageId>('coral_cavern');
  const [selectedAvatar, setSelectedAvatar] = useState<PlayerAvatarId>('butterfly');
  const [muted, setMuted] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<OceanFrenzyEngine | null>(null);
  const gameStateRef = useRef<GameState>(gameState);

  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  const handleStageClear = useCallback((snapshot: HudSnapshot) => {
    setHud(snapshot);
    setGameState('ROUND_SUMMARY');
  }, []);

  const handleGameOver = useCallback((snapshot: HudSnapshot) => {
    setHud(snapshot);
    setGameState('GAME_OVER');
  }, []);

  if (!engineRef.current) {
    engineRef.current = new OceanFrenzyEngine(
      selectedStage,
      selectedAvatar,
      handleStageClear,
      handleGameOver
    );
  }

  const [hud, setHud] = useState<HudSnapshot>(() =>
    engineRef.current!.getHudSnapshot()
  );

  const syncCanvasSize = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    const engine = engineRef.current;
    if (!canvas || !container || !engine) return;

    const rect = container.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(320, Math.floor(rect.width));
    const h = Math.max(240, Math.floor(rect.height));

    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    engine.resize(w, h);
  }, []);

  // Main animation loop
  useEffect(() => {
    syncCanvasSize();
    window.addEventListener('resize', syncCanvasSize);

    let rafId = 0;
    let lastTime = performance.now();
    let hudSyncAccum = 0;

    const frame = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      const engine = engineRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      const state = gameStateRef.current;

      if (engine && ctx) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        if (state === 'TITLE_MENU') {
          engine.update(dt, true);
          engine.render(ctx, true);
        } else if (state === 'PLAYING') {
          engine.update(dt, false);
          engine.render(ctx, false);
          hudSyncAccum += dt;
          if (hudSyncAccum >= 0.08) {
            hudSyncAccum = 0;
            setHud(engine.getHudSnapshot());
          }
        } else {
          // PAUSED, ROUND_SUMMARY, GAME_OVER: keep rendering frozen frame
          engine.render(ctx, false);
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', syncCanvasSize);
    };
  }, [syncCanvasSize]);

  // Keyboard controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const engine = engineRef.current;
      if (!engine) return;

      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (gameStateRef.current === 'PLAYING') {
          setHud(engine.getHudSnapshot());
          setGameState('PAUSED');
        } else if (gameStateRef.current === 'PAUSED') {
          setGameState('PLAYING');
        }
        return;
      }

      if (
        (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') &&
        gameStateRef.current === 'PLAYING'
      ) {
        e.preventDefault();
        engine.triggerDash();
        return;
      }

      engine.keysPressed.add(e.code);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      engineRef.current?.keysPressed.delete(e.code);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
  };

  const handleSelectStage = (stageId: StageId) => {
    setSelectedStage(stageId);
    const stage = getStageById(stageId);
    setSelectedAvatar(stage.defaultAvatar);
    if (engineRef.current && gameState === 'TITLE_MENU') {
      engineRef.current.resetStage(stageId, stage.defaultAvatar);
      setHud(engineRef.current.getHudSnapshot());
    }
  };

  const handleSelectAvatar = (avatarId: PlayerAvatarId) => {
    setSelectedAvatar(avatarId);
    if (engineRef.current && gameState === 'TITLE_MENU') {
      engineRef.current.player.avatar = avatarId;
      setHud(engineRef.current.getHudSnapshot());
    }
  };

  const startStage = useCallback(
    (stageId: StageId, avatar: PlayerAvatarId) => {
      const engine = engineRef.current;
      if (!engine) return;
      engine.resetStage(stageId, avatar);
      syncCanvasSize();
      setHud(engine.getHudSnapshot());
      setGameState('PLAYING');
    },
    [syncCanvasSize]
  );

  const handleStartGame = () => {
    startStage(selectedStage, selectedAvatar);
  };

  const handleRestart = () => {
    startStage(selectedStage, selectedAvatar);
  };

  const handleNextStage = () => {
    const idx = STAGES.findIndex((s) => s.id === selectedStage);
    if (idx >= 0 && idx < STAGES.length - 1) {
      const next = STAGES[idx + 1];
      setSelectedStage(next.id);
      setSelectedAvatar(next.defaultAvatar);
      startStage(next.id, next.defaultAvatar);
    }
  };

  const handleGoTitle = () => {
    if (engineRef.current) {
      engineRef.current.resetStage(selectedStage, selectedAvatar);
      setHud(engineRef.current.getHudSnapshot());
    }
    setGameState('TITLE_MENU');
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (gameState !== 'PLAYING' || !engineRef.current || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    engineRef.current.setPointerTarget(e.clientX - rect.left, e.clientY - rect.top);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (gameState !== 'PLAYING' || !engineRef.current || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    engineRef.current.setPointerTarget(e.clientX - rect.left, e.clientY - rect.top);
    if (e.button === 0 && e.pointerType === 'mouse') {
      engineRef.current.triggerDash();
    }
  };

  return (
    <div className="w-screen h-screen flex flex-col overflow-hidden bg-[#041828]">
      {gameState !== 'TITLE_MENU' && (
        <GameHUD
          hud={hud}
          muted={muted}
          onToggleMute={handleToggleMute}
          onPause={() => {
            if (engineRef.current) setHud(engineRef.current.getHudSnapshot());
            setGameState((prev) => (prev === 'PLAYING' ? 'PAUSED' : 'PLAYING'));
          }}
          onDash={() => engineRef.current?.triggerDash()}
        />
      )}

      <div ref={containerRef} className="relative flex-1 w-full overflow-hidden">
        <canvas
          ref={canvasRef}
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerDown}
          className={`block w-full h-full ${
            gameState === 'PLAYING' ? 'cursor-crosshair' : 'cursor-default'
          }`}
        />

        {gameState === 'TITLE_MENU' && (
          <TitleScreen
            selectedStage={selectedStage}
            selectedAvatar={selectedAvatar}
            highScore={hud.highScore}
            muted={muted}
            onSelectStage={handleSelectStage}
            onSelectAvatar={handleSelectAvatar}
            onToggleMute={handleToggleMute}
            onStartGame={handleStartGame}
          />
        )}

        <GameModals
          gameState={gameState}
          hud={hud}
          onResume={() => setGameState('PLAYING')}
          onRestart={handleRestart}
          onNextStage={handleNextStage}
          onGoTitle={handleGoTitle}
        />
      </div>
    </div>
  );
}
