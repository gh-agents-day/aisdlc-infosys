export interface HudElements {
  score: HTMLElement;
  combo: HTMLElement;
  distance: HTMLElement;
}

export function formatDistance(units: number): string {
  return units >= 1000 ? `${(units / 1000).toFixed(2)} km` : `${Math.floor(units)} m`;
}

export function updateHud(el: HudElements, score: number, combo: number, distance: number): void {
  el.score.textContent = score.toLocaleString();
  el.combo.textContent = combo > 1 ? `x${combo} COMBO` : '';
  el.combo.classList.toggle('hot', combo >= 5);
  el.distance.textContent = formatDistance(distance);
}
