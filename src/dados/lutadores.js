// Quem pode lutar no duelo 1x1. h: herói que empresta o corpo e as contas; cl: caminho dele; hp e f acertam a balança (1 = como está).
export const LUTADORES = {
  campeao: { nome: 'Guerreiro', h: 'guerreiro', cl: 'campeao', jeito: 'Espada e escudo, equilibrado', hp: 0.89, f: 0.89 },
  paladino: { nome: 'Paladino', h: 'guerreiro', cl: 'paladino', jeito: 'Escudo e luz, aguenta muito', hp: 0.65, f: 0.65 },
  arqueiro: { nome: 'Arqueiro', h: 'guerreiro', cl: 'arqueiro', jeito: 'Flechas de longe', longe: 1, hp: 1.38, f: 1.38 },
  mago: { nome: 'Mago', h: 'guerreiro', cl: 'mago', jeito: 'Fogo roxo de longe', longe: 1, hp: 1.36, f: 1.36 },
  clerigo: { nome: 'Clérigo', h: 'guerreiro', cl: 'clerigo', jeito: 'Luz que fere e cura', longe: 1, hp: 0.78, f: 0.78 },
  assassino: { nome: 'Assassino', h: 'guerreiro', cl: 'assassino', jeito: 'Rápido e crítico', hp: 0.97, f: 0.97 },
  berserker: { nome: 'Berserker', h: 'guerreiro', cl: 'berserker', jeito: 'Machado pesado', hp: 1.03, f: 1.03 },
  monge: { nome: 'Monge', h: 'guerreiro', cl: 'monge', jeito: 'Punhos sem parar', hp: 1.07, f: 1.07 },
  brynja: { nome: 'Brynja', h: 'barbara', cl: 'furia', jeito: 'Machado e fúria', hp: 0.99, f: 0.99 },
  vesper: { nome: 'Vesper', h: 'elfo', cl: 'lua', jeito: 'Adagas e fumaça', hp: 0.85, f: 0.85 },
  morga: { nome: 'Morga', h: 'orc', cl: 'tempestade', jeito: 'Espíritos e raios', longe: 1, hp: 1.14, f: 1.14 },
  durgan: { nome: 'Durgan', h: 'anao', cl: 'runas', jeito: 'Martelo e máquinas', hp: 1.08, f: 1.08 },
  skaldur: { nome: 'Skaldur', h: 'gelo', cl: 'jarl', jeito: 'Gelo que prende', hp: 1.04, f: 1.04 },
};
export const NV_X1 = 50;                  // todo mundo luta no mesmo nível, sem equipamento nem talento
