export interface SceneParticle {
  id: number;
  size: number;
  x: number;
  y: number;
  duration: number;
  delay: number;
  driftX: number;
  travelY: number;
  opacityPeak: number;
}

const createParticle = (id: number): SceneParticle => ({
  id,
  size: Math.random() * 2 + 1,
  x: Math.random() * 100,
  y: Math.random() * 100,
  duration: Math.random() * 15 + 15,
  delay: Math.random() * -20,
  driftX: (Math.random() - 0.5) * 36,
  travelY: -(Math.random() * 240 + 180),
  opacityPeak: Math.random() * 0.18 + 0.18,
});

export const SCENE_PARTICLES = Array.from({ length: 7 }, (_, index) =>
  createParticle(index)
);
