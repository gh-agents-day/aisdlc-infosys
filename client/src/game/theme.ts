/**
 * Visual palette used by the renderer and CSS.
 * v1.0 ships a single theme. (CR-001 asks for more — see docs/requirements.)
 */
export interface Theme {
  id: string;
  name: string;
  skyTop: string;
  skyBottom: string;
  sunTop: string;
  sunBottom: string;
  grid: string;
  ship: string;
  orb: string;
  obstacles: string[];
  text: string;
}

export const NEON: Theme = {
  id: 'neon',
  name: 'Neon',
  skyTop: '#05010f',
  skyBottom: '#1a0533',
  sunTop: '#ffd319',
  sunBottom: '#ff2bd6',
  grid: 'rgba(255, 43, 214, 0.35)',
  ship: '#00f0ff',
  orb: '#fffb00',
  obstacles: ['#ff2bd6', '#ff8a00', '#a26bff', '#ff3864'],
  text: '#ffffff',
};

export const currentTheme: Theme = NEON;
