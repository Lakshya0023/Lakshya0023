// Everything you might want to change lives here.
export const USER = 'Lakshya0023'

// How many recent weeks the city covers. Fewer weeks = bigger buildings.
export const WEEKS = 20

// The message on the banner the plane pulls across the sky. Use '' for no plane.
export const BANNER = 'Open to internships 2026-27'

// Repos to leave off the radar and out of the language count.
export const IGNORE = ['Lakshya0023', 'DATABASE_PROJECT']

// Short names for the radar. A repo that isn't listed shows its own name.
export const NAMES = {
  'lakshya-portfolio': 'Portfolio',
  'KUBERNETES-AUTO-HEALING-AI-DEVOPS--AGENT': 'KubeSentinel',
  KavachAI: 'Kavach AI',
  HackerRank: 'Campaign Planner',
  GRIDSENSE: 'GridSense',
  db_project: 'Warehouse',
  'NETWORK-INTRUSION-AI-BASED-THREAT-DETECTION-SYSTEM': 'NIDS',
  DEBUGGERS_INNOHACK: 'BhoomiSeva',
  'Autonomous-Human-AI-Maintenance-Copilot': 'AI Maintenance',
}

// Two looks: GitHub shows the one that matches the visitor's theme.
export const THEMES = {
  dark: {
    night: true,
    sky: ['#070b18', '#0a1a26', '#0b2c2c'], border: '#1f3a3c',
    ink: '#e6f5ee', muted: '#9fb8ae', accent: '#00c97b', grid: '#1f5248',
    scene: ['#070b18', '#0b2230', '#0a2a30', '#071a22'], ripple: '#5fd6c0', aurora: ['#00e08a', '#3aa0ff'],
    slab: ['#1a2b2a', '#16302f', '#0e2122'], lot: ['#1d3731', '#213c38'], park: '#17452f', pond: '#1c5f78', court: '#7a4a35', tree: ['#1f7a4f', '#35ad73'],
    road: '#0b1416', line: '#5d7a72', tint: '#0c3a66', plane: '#e6f5ee',
    // [roof, left wall, right wall] for contribution levels 1 to 4
    walls: [['#1f6f55', '#15503d', '#0f3b2d'], ['#138a62', '#0f6548', '#0b4a35'], ['#07a86c', '#0a7a51', '#07593b'], ['#2fe39b', '#06935d', '#046a43']],
    glass: '#08231b', lit: ['#ffe08a', '#c9ffe6'],
    langs: { Python: '#00a888', TypeScript: '#338ced', JavaScript: '#d28e05', HTML: '#e76624', CSS: '#9887ef' },
    spare: ['#e24d8b', '#0aac23', '#eb6263'], other: '#7d8f88',
  },
  light: {
    night: false,
    sky: ['#cfeaff', '#e6f6ff', '#f5fcf8'], border: '#cfe3da',
    ink: '#10231c', muted: '#38524b', accent: '#00814f', grid: '#b9d6ca',
    scene: ['#8ecbff', '#cfeaff', '#a9dcf2', '#7cc3e3'], ripple: '#ffffff',
    slab: ['#dfe8e4', '#c3cfca', '#a9b9b3'], lot: ['#eef4f1', '#e6eeea'], park: '#b5e2bf', pond: '#7cc8ea', court: '#e0a083', tree: ['#3a9a5d', '#62c485'],
    road: '#7f918b', line: '#ffffff', tint: '#8fc2f0', plane: '#e5484d',
    walls: [['#b5ecd1', '#8fdab8', '#74c6a2'], ['#7fdcb1', '#55c593', '#3eac7c'], ['#3fc78d', '#1fa76f', '#168a5b'], ['#12a566', '#0a7f4e', '#07653e']],
    glass: '#e9fbff', lit: ['#ffffff', '#cdeeff'],
    langs: { Python: '#00b894', TypeScript: '#257de0', JavaScript: '#f2a600', HTML: '#f47230', CSS: '#6a4ce2' },
    spare: ['#ee7fac', '#008a17', '#ec4647'], other: '#7d8f88',
  },
}
