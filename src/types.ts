export type Position = 'GK' | 'DF' | 'MF' | 'FW';

export interface Player {
  id: string;
  name: string;
  rating: number;
  position: Position;
  price: number;
  nationality: string;
  image?: string;
  team?: string;
}

export interface Team {
  id: string;
  name: string;
  players: Player[];
  formation: string;
  budget: number;
  leaguePoints: number;
  matchesPlayed: number;
}

export type Screen = 'dashboard' | 'team' | 'market' | 'match' | 'history';
