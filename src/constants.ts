import { Player } from './types';

export const INITIAL_MARKET_PLAYERS: Player[] = [
  { id: '1', name: 'Kylian Mbappe', rating: 91, position: 'FW', price: 120000, nationality: 'French', image: 'https://picsum.photos/seed/mbappe/200' },
  { id: '2', name: 'Erling Haaland', rating: 91, position: 'FW', price: 115000, nationality: 'Norwegian', image: 'https://picsum.photos/seed/haaland/200' },
  { id: '3', name: 'Kevin De Bruyne', rating: 90, position: 'MF', price: 95000, nationality: 'Belgian', image: 'https://picsum.photos/seed/debruyne/200' },
  { id: '4', name: 'Jude Bellingham', rating: 88, position: 'MF', price: 105000, nationality: 'English', image: 'https://picsum.photos/seed/bellingham/200' },
  { id: '5', name: 'Vinicius Jr', rating: 89, position: 'FW', price: 110000, nationality: 'Brazilian', image: 'https://picsum.photos/seed/vinicius/200' },
  { id: '6', name: 'Virgil van Dijk', rating: 89, position: 'DF', price: 85000, nationality: 'Dutch', image: 'https://picsum.photos/seed/vandijk/200' },
  { id: '7', name: 'Alisson Becker', rating: 89, position: 'GK', price: 80000, nationality: 'Brazilian', image: 'https://picsum.photos/seed/alisson/200' },
  { id: '8', name: 'Mohamed Salah', rating: 89, position: 'FW', price: 90000, nationality: 'Egyptian', image: 'https://picsum.photos/seed/salah/200' },
  { id: '9', name: 'Rodri', rating: 89, position: 'MF', price: 92000, nationality: 'Spanish', image: 'https://picsum.photos/seed/rodri/200' },
  { id: '10', name: 'Ruben Dias', rating: 88, position: 'DF', price: 82000, nationality: 'Portuguese', image: 'https://picsum.photos/seed/dias/200' },
  { id: '11', name: 'Harry Kane', rating: 90, position: 'FW', price: 98000, nationality: 'English', image: 'https://picsum.photos/seed/kane/200' },
  { id: '12', name: 'Ederson', rating: 88, position: 'GK', price: 78000, nationality: 'Brazilian', image: 'https://picsum.photos/seed/ederson/200' },
  { id: '13', name: 'Bukayo Saka', rating: 86, position: 'FW', price: 85000, nationality: 'English', image: 'https://picsum.photos/seed/saka/200' },
  { id: '14', name: 'Martin Odegaard', rating: 87, position: 'MF', price: 88000, nationality: 'Norwegian', image: 'https://picsum.photos/seed/odegaard/200' },
  { id: '15', name: 'William Saliba', rating: 86, position: 'DF', price: 75000, nationality: 'French', image: 'https://picsum.photos/seed/saliba/200' },
  { id: '16', name: 'Eldor Shomurodov', rating: 78, position: 'FW', price: 15000, nationality: 'Uzbek', image: 'https://picsum.photos/seed/shomurodov/200' },
  { id: '17', name: 'Abbosbek Fayzullaev', rating: 76, position: 'MF', price: 12000, nationality: 'Uzbek', image: 'https://picsum.photos/seed/fayzullaev/200' },
  { id: '18', name: 'Jaloliddin Masharipov', rating: 75, position: 'MF', price: 10000, nationality: 'Uzbek', image: 'https://picsum.photos/seed/masharipov/200' },
  { id: '19', name: 'Otabek Shukurov', rating: 74, position: 'MF', price: 8000, nationality: 'Uzbek', image: 'https://picsum.photos/seed/shukurov/200' },
  { id: '20', name: 'Igor Sergeev', rating: 72, position: 'FW', price: 5000, nationality: 'Uzbek', image: 'https://picsum.photos/seed/sergeev/200' },
];

export const INITIAL_USER_TEAM_PLAYERS: Player[] = [
  { id: 'u1', name: 'Donnarumma', rating: 86, position: 'GK', price: 45000, nationality: 'Italian', image: 'https://picsum.photos/seed/donnarumma/200' },
  { id: 'u2', name: 'Hakimi', rating: 84, position: 'DF', price: 40000, nationality: 'Moroccan', image: 'https://picsum.photos/seed/hakimi/200' },
  { id: 'u3', name: 'Marquinhos', rating: 85, position: 'DF', price: 42000, nationality: 'Brazilian', image: 'https://picsum.photos/seed/marquinhos/200' },
  { id: 'u4', name: 'Theo Hernandez', rating: 85, position: 'DF', price: 43000, nationality: 'French', image: 'https://picsum.photos/seed/theo/200' },
  { id: 'u5', name: 'Walker', rating: 84, position: 'DF', price: 38000, nationality: 'English', image: 'https://picsum.photos/seed/walker/200' },
  { id: 'u6', name: 'Pedri', rating: 85, position: 'MF', price: 50000, nationality: 'Spanish', image: 'https://picsum.photos/seed/pedri/200' },
  { id: 'u7', name: 'Musiala', rating: 86, position: 'MF', price: 55000, nationality: 'German', image: 'https://picsum.photos/seed/musiala/200' },
  { id: 'u8', name: 'Gavi', rating: 83, position: 'MF', price: 45000, nationality: 'Spanish', image: 'https://picsum.photos/seed/gavi/200' },
  { id: 'u9', name: 'Leao', rating: 85, position: 'FW', price: 60000, nationality: 'Portuguese', image: 'https://picsum.photos/seed/leao/200' },
  { id: 'u10', name: 'Osimhen', rating: 87, position: 'FW', price: 75000, nationality: 'Nigerian', image: 'https://picsum.photos/seed/osimhen/200' },
  { id: 'u11', name: 'Rashford', rating: 83, position: 'FW', price: 48000, nationality: 'English', image: 'https://picsum.photos/seed/rashford/200' },
];

export const OPPONENT_TEAMS = [
  'Real Madrid', 'Manchester City', 'FC Barcelona', 'Liverpool FC', 'Bayern Munich', 'Arsenal FC', 'PSG', 'Inter Milan'
];
