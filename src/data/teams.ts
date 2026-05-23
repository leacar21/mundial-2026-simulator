import type { Team } from '../types';

// Ratings derived from World Football Elo (eloratings.net, Jan 2026)
// Formula: rating = (elo - 1200) / 10, clamped to [30, 97]
// Anchors: Spain 97 (Elo 2171), Argentina 91 (Elo 2113), France 86 (Elo 2063),
//          England 84 (Elo 2042), Colombia 80 (Elo 1998), Netherlands 79 (Elo 1990)
export const DEFAULT_TEAMS: Team[] = [
  // Group A
  { code: 'mx',     name: 'México',           confederation: 'CONCACAF', rating: 65, group: 'A' },
  { code: 'kr',     name: 'Corea del Sur',    confederation: 'AFC',      rating: 63, group: 'A' },
  { code: 'za',     name: 'Sudáfrica',        confederation: 'CAF',      rating: 48, group: 'A' },
  { code: 'cz',     name: 'Chequia',          confederation: 'UEFA',     rating: 57, group: 'A' },

  // Group B
  { code: 'ch',     name: 'Suiza',            confederation: 'UEFA',     rating: 71, group: 'B' },
  { code: 'ca',     name: 'Canadá',           confederation: 'CONCACAF', rating: 62, group: 'B' },
  { code: 'ba',     name: 'Bosnia-Herz.',     confederation: 'UEFA',     rating: 52, group: 'B' },
  { code: 'qa',     name: 'Qatar',            confederation: 'AFC',      rating: 44, group: 'B' },

  // Group C
  { code: 'br',     name: 'Brasil',           confederation: 'CONMEBOL', rating: 82, group: 'C' },
  { code: 'ma',     name: 'Marruecos',        confederation: 'CAF',      rating: 71, group: 'C' },
  { code: 'gb-sct', name: 'Escocia',          confederation: 'UEFA',     rating: 60, group: 'C' },
  { code: 'ht',     name: 'Haití',            confederation: 'CONCACAF', rating: 32, group: 'C' },

  // Group D
  { code: 'tr',     name: 'Turquía',          confederation: 'UEFA',     rating: 70, group: 'D' },
  { code: 'us',     name: 'Estados Unidos',   confederation: 'CONCACAF', rating: 65, group: 'D' },
  { code: 'py',     name: 'Paraguay',         confederation: 'CONMEBOL', rating: 56, group: 'D' },
  { code: 'au',     name: 'Australia',        confederation: 'AFC',      rating: 58, group: 'D' },

  // Group E
  { code: 'de',     name: 'Alemania',         confederation: 'UEFA',     rating: 76, group: 'E' },
  { code: 'ec',     name: 'Ecuador',          confederation: 'CONMEBOL', rating: 63, group: 'E' },
  { code: 'ci',     name: 'Costa de Marfil',  confederation: 'CAF',      rating: 65, group: 'E' },
  { code: 'cw',     name: 'Curazao',          confederation: 'CONCACAF', rating: 38, group: 'E' },

  // Group F
  { code: 'nl',     name: 'Países Bajos',     confederation: 'UEFA',     rating: 79, group: 'F' },
  { code: 'jp',     name: 'Japón',            confederation: 'AFC',      rating: 70, group: 'F' },
  { code: 'se',     name: 'Suecia',           confederation: 'UEFA',     rating: 60, group: 'F' },
  { code: 'tn',     name: 'Túnez',            confederation: 'CAF',      rating: 51, group: 'F' },

  // Group G
  { code: 'be',     name: 'Bélgica',          confederation: 'UEFA',     rating: 74, group: 'G' },
  { code: 'nz',     name: 'Nueva Zelanda',    confederation: 'OFC',      rating: 44, group: 'G' },
  { code: 'eg',     name: 'Egipto',           confederation: 'CAF',      rating: 53, group: 'G' },
  { code: 'ir',     name: 'Irán',             confederation: 'AFC',      rating: 58, group: 'G' },

  // Group H
  { code: 'es',     name: 'España',           confederation: 'UEFA',     rating: 97, group: 'H' },
  { code: 'uy',     name: 'Uruguay',          confederation: 'CONMEBOL', rating: 74, group: 'H' },
  { code: 'sa',     name: 'Arabia Saudita',   confederation: 'AFC',      rating: 49, group: 'H' },
  { code: 'cv',     name: 'Cabo Verde',       confederation: 'CAF',      rating: 54, group: 'H' },

  // Group I
  { code: 'fr',     name: 'Francia',          confederation: 'UEFA',     rating: 86, group: 'I' },
  { code: 'no',     name: 'Noruega',          confederation: 'UEFA',     rating: 71, group: 'I' },
  { code: 'sn',     name: 'Senegal',          confederation: 'CAF',      rating: 66, group: 'I' },
  { code: 'iq',     name: 'Irak',             confederation: 'AFC',      rating: 47, group: 'I' },

  // Group J
  { code: 'ar',     name: 'Argentina',        confederation: 'CONMEBOL', rating: 91, group: 'J' },
  { code: 'at',     name: 'Austria',          confederation: 'UEFA',     rating: 65, group: 'J' },
  { code: 'dz',     name: 'Argelia',          confederation: 'CAF',      rating: 62, group: 'J' },
  { code: 'jo',     name: 'Jordania',         confederation: 'AFC',      rating: 43, group: 'J' },

  // Group K
  { code: 'co',     name: 'Colombia',         confederation: 'CONMEBOL', rating: 80, group: 'K' },
  { code: 'pt',     name: 'Portugal',         confederation: 'UEFA',     rating: 79, group: 'K' },
  { code: 'cd',     name: 'DR Congo',         confederation: 'CAF',      rating: 47, group: 'K' },
  { code: 'uz',     name: 'Uzbekistán',       confederation: 'AFC',      rating: 44, group: 'K' },

  // Group L
  { code: 'gb-eng', name: 'Inglaterra',       confederation: 'UEFA',     rating: 84, group: 'L' },
  { code: 'hr',     name: 'Croacia',          confederation: 'UEFA',     rating: 66, group: 'L' },
  { code: 'gh',     name: 'Ghana',            confederation: 'CAF',      rating: 46, group: 'L' },
  { code: 'pa',     name: 'Panamá',           confederation: 'CONCACAF', rating: 44, group: 'L' },
];
