// ================== Izadora's skins ==================
// hair: 'long' | 'longer' | 'bob' | 'pony'      outfit: 'dress' | 'dots' | 'gi' | 'coat' | 'gym' | 'bikini'
// extras: 'headband' | 'tiara' | 'flower' | 'sunglasses'       cores: palette overrides (see characters.js for the letters)
const SKINS = [
  { nome: 'Clássica', hair: 'long', outfit: 'dress', cores: {} },

  { nome: 'Izadora Karatê', hair: 'long', outfit: 'gi', extras: ['headband'],
    cores: { G: '#f4f0e8', g: '#cfc8bc', K: '#1e1e26', r: '#e8364f', L: '#f4f0e8', F: '#f7c9a5' } },

  { nome: 'Izadora Farmácia', hair: 'long', outfit: 'coat',
    cores: { W: '#fafafa', w: '#cfd6de', p: '#6fb4f2', c: '#e8364f', L: '#6fb4f2', F: '#ffffff' } },

  { nome: 'Izadora Academia', hair: 'pony', outfit: 'gym',
    cores: { T: '#e85d8a', K: '#2b2b38', k: '#4a4a5c', q: '#e85d8a', L: '#2b2b38', F: '#ffffff' } },

  { nome: 'Izadora de Vestido', hair: 'long', outfit: 'dots', extras: ['flower'],
    cores: { D: '#7fb0f0', d: '#4f7fc0', w: '#ffffff', q: '#ff8fb1', Q: '#ffd23f', F: '#ffffff' } },

  { nome: 'Izadora Ruiva', hair: 'longer', outfit: 'dress',
    cores: { H: '#c8401e', h: '#f07a3a', j: '#8a2a12', D: '#3f9a6a', d: '#2a6a4a', w: '#ffd23f', F: '#6b3a22' } },

  { nome: 'Izadora Caldas Novas', hair: 'long', outfit: 'bikini', extras: ['sunglasses', 'flower'], // beach day: sunglasses on the head, hibiscus, flip-flops
    cores: { B: '#e8283c', b: '#a81a2c', N: '#2b2b38', n: '#8fd8ff', q: '#ff5a5a', Q: '#ffd23f', F: '#ffd23f' } },

  { nome: 'Izadora Cabelo Curto', hair: 'bob', outfit: 'dress',
    cores: { H: '#1e1a22', h: '#4a4258', j: '#0e0a10' } },
];
