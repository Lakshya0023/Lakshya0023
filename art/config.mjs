// Everything you might want to change lives here.
export const USER = 'Lakshya0023'

// How many recent weeks the city covers. Fewer weeks = bigger buildings.
export const WEEKS = 26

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
    sky: ['#0d1117', '#0b1f1d', '#0d3a2e'], border: '#1f3a33',
    ink: '#e6f5ee', muted: '#9fb8ae', accent: '#00c97b', grid: '#1d4a3c',
    slab: ['#13231f', '#0c1815', '#091210'], lot: '#1a322b', park: '#173d2c', tree: ['#1f7a4f', '#2b9a64'],
    road: '#0a1311', line: '#48645b',
    // [roof, left wall, right wall] for contribution levels 1 to 4
    walls: [['#1f6f55', '#15503d', '#0f3b2d'], ['#138a62', '#0f6548', '#0b4a35'], ['#07a86c', '#0a7a51', '#07593b'], ['#2fe39b', '#06935d', '#046a43']],
    glass: '#08231b', lit: ['#ffe08a', '#c9ffe6'],
    langs: { Python: '#00a888', TypeScript: '#338ced', JavaScript: '#d28e05', HTML: '#e76624', CSS: '#9887ef' },
    spare: ['#e24d8b', '#0aac23', '#eb6263'], other: '#7d8f88',
  },
  light: {
    night: false,
    sky: ['#cfeaff', '#e6f6ff', '#f5fcf8'], border: '#cfe3da',
    ink: '#10231c', muted: '#47625a', accent: '#00814f', grid: '#b9d6ca',
    slab: ['#dfe9e4', '#b9c9c2', '#a5b8b0'], lot: '#eef4f1', park: '#c5e8cf', tree: ['#3fa565', '#5bbf7f'],
    road: '#8fa19a', line: '#ffffff',
    walls: [['#b5ecd1', '#8fdab8', '#74c6a2'], ['#7fdcb1', '#55c593', '#3eac7c'], ['#3fc78d', '#1fa76f', '#168a5b'], ['#12a566', '#0a7f4e', '#07653e']],
    glass: '#e9fbff', lit: ['#ffffff', '#cdeeff'],
    langs: { Python: '#00b894', TypeScript: '#257de0', JavaScript: '#f2a600', HTML: '#f47230', CSS: '#6a4ce2' },
    spare: ['#ee7fac', '#008a17', '#ec4647'], other: '#7d8f88',
  },
}
