import { PlayerAvatarId, SpeciesDef, SpeciesId, StageConfig, StageId } from '../types/game';

export const SPECIES_DEFS: Record<SpeciesId, SpeciesDef> = {
  boxfish: {
    id: 'boxfish',
    nameVi: 'Cá Hộp Vàng',
    tier: 1,
    baseRadius: 15,
    baseSpeed: 115,
    points: 10,
    growthValue: 4,
  },
  snapper: {
    id: 'snapper',
    nameVi: 'Cá Hồng San Hô',
    tier: 2,
    baseRadius: 24,
    baseSpeed: 128,
    points: 20,
    growthValue: 7,
  },
  cichlid: {
    id: 'cichlid',
    nameVi: 'Cá Vàng Lam',
    tier: 2,
    baseRadius: 26,
    baseSpeed: 132,
    points: 25,
    growthValue: 8,
  },
  cuttlefish: {
    id: 'cuttlefish',
    nameVi: 'Mực Nang Đỏ',
    tier: 3,
    baseRadius: 34,
    baseSpeed: 145,
    points: 45,
    growthValue: 13,
    canInk: true,
  },
  barracuda: {
    id: 'barracuda',
    nameVi: 'Cá Nhồng Đốm',
    tier: 4,
    baseRadius: 48,
    baseSpeed: 175,
    points: 85,
    growthValue: 22,
    canStunTail: true,
  },
  leopard_shark: {
    id: 'leopard_shark',
    nameVi: 'Cá Mập Báo',
    tier: 5,
    baseRadius: 62,
    baseSpeed: 158,
    points: 150,
    growthValue: 30,
    canStunTail: true,
  },
  great_shark: {
    id: 'great_shark',
    nameVi: 'Cá Mập Trắng',
    tier: 5,
    baseRadius: 68,
    baseSpeed: 165,
    points: 180,
    growthValue: 34,
    canStunTail: true,
  },
  anglerfish: {
    id: 'anglerfish',
    nameVi: 'Cá Đèn Lồng',
    tier: 4,
    baseRadius: 50,
    baseSpeed: 138,
    points: 110,
    growthValue: 24,
    canStunTail: true,
    isDeepGlow: true,
  },
};

export const PLAYER_AVATARS: Record<
  PlayerAvatarId,
  { id: PlayerAvatarId; nameVi: string; descVi: string; accent: string }
> = {
  butterfly: {
    id: 'butterfly',
    nameVi: 'Cá Bướm Lam Vàng',
    descVi: 'Nhanh nhẹn, cân bằng tốt tại rạn san hô.',
    accent: '#facc15',
  },
  lionfish: {
    id: 'lionfish',
    nameVi: 'Cá Sư Tử Gai',
    descVi: 'Uy lực, hồi năng lượng lướt nhanh hơn.',
    accent: '#fb923c',
  },
  triggerfish: {
    id: 'triggerfish',
    nameVi: 'Cá Bò Vằn Lục',
    descVi: 'Săn mồi tầng sâu, tăng tốc mạnh mẽ.',
    accent: '#4ade80',
  },
};

export const STAGES: StageConfig[] = [
  {
    id: 'coral_cavern',
    numberLabel: 'Màn 1',
    nameVi: 'Rạn San Hô Xanh',
    subtitleVi: 'Vùng nước ngọc lam đầy cá hộp nhỏ, mực nang và cá mập tuần tra.',
    theme: 'turquoise',
    defaultAvatar: 'butterfly',
    targetGrowth: 180,
    stageMarkers: [0.33, 0.72],
    timeLimitSec: 210,
    hasPearlClam: false,
    hasFishingLure: false,
    hasCuttlefishInk: true,
    speciesPool: ['boxfish', 'snapper', 'cuttlefish', 'barracuda', 'great_shark'],
  },
  {
    id: 'purple_ruins',
    numberLabel: 'Màn 2',
    nameVi: 'Đền Đá Tím & Trai Ngọc',
    subtitleVi: 'Thu thập ngọc trai quý từ sò khổng lồ và tránh bẫy móc câu.',
    theme: 'purple',
    defaultAvatar: 'lionfish',
    targetGrowth: 240,
    stageMarkers: [0.32, 0.7],
    timeLimitSec: 240,
    hasPearlClam: true,
    hasFishingLure: true,
    hasCuttlefishInk: true,
    speciesPool: ['boxfish', 'snapper', 'cichlid', 'cuttlefish', 'leopard_shark'],
  },
  {
    id: 'twilight_abyss',
    numberLabel: 'Màn 3',
    nameVi: 'Hố Sâu Phát Sáng',
    subtitleVi: 'Đối đầu Cá Đèn Lồng và cắn đuôi Cá Nhồng để nhận điểm +25 liên hoàn.',
    theme: 'abyss',
    defaultAvatar: 'triggerfish',
    targetGrowth: 300,
    stageMarkers: [0.3, 0.68],
    timeLimitSec: 220,
    hasPearlClam: true,
    hasFishingLure: true,
    hasCuttlefishInk: true,
    speciesPool: ['boxfish', 'cichlid', 'cuttlefish', 'anglerfish', 'barracuda', 'great_shark'],
  },
  {
    id: 'endless',
    numberLabel: 'Vô Tận',
    nameVi: 'Đại Dương Frenzy',
    subtitleVi: 'Không giới hạn thời gian — leo chuỗi thức ăn và phá kỷ lục điểm số.',
    theme: 'turquoise',
    defaultAvatar: 'butterfly',
    targetGrowth: 320,
    stageMarkers: [0.3, 0.68],
    timeLimitSec: null,
    hasPearlClam: true,
    hasFishingLure: true,
    hasCuttlefishInk: true,
    speciesPool: [
      'boxfish',
      'snapper',
      'cichlid',
      'cuttlefish',
      'barracuda',
      'anglerfish',
      'leopard_shark',
      'great_shark',
    ],
  },
];

export function getStageById(id: StageId): StageConfig {
  return STAGES.find((s) => s.id === id) ?? STAGES[0];
}

export function getPlayerRadiusForTier(tier: 1 | 2 | 3 | 4): number {
  switch (tier) {
    case 1:
      return 21;
    case 2:
      return 31;
    case 3:
      return 44;
    case 4:
      return 58;
  }
}

export function getMaxEdibleNpcTier(playerTier: 1 | 2 | 3 | 4): number {
  switch (playerTier) {
    case 1:
      return 1; // Eats boxfish (tier 1)
    case 2:
      return 2; // Eats boxfish, snapper, cichlid
    case 3:
      return 3; // Also eats cuttlefish
    case 4:
      return 5; // Apex! Can eat barracuda, anglerfish, and even sharks!
  }
}
