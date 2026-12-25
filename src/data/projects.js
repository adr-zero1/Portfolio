export const githubUser = 'adr-zero1';

export const projectCategories = [
  { id: 'cybersecurity', label: 'Cybersecurity' },
  { id: 'cryptography', label: 'Cryptography' },
  { id: 'software', label: 'Software development' },
  { id: 'other', label: 'Other technical projects' },
];

export const projects = [
  {
    repository: 'blockchain-ecdsa-eddsa',
    title: 'Blockchain with ECDSA and EdDSA',
    description:
      'A minimal blockchain where ECDSA (secp256k1) and EdDSA (Ed25519) transactions share the same block. The curve arithmetic is written from scratch and validated against the official RFC test vectors. It then attacks its own signatures, up to recovering a private key from a repeated nonce.',
    highlightsLabel: 'Attacks included',
    highlights: ['Nonce reuse', 'signature malleability', 'replay', 'discrete log on small curves'],
    technologies: ['Python', 'secp256k1', 'Ed25519', 'SHA-256', 'pytest'],
    categories: ['cybersecurity', 'cryptography'],
    art: 'blockchain',
    featured: true,
  },
  {
    repository: 'roque-chess',
    title: 'Chess game with its own engine',
    description:
      'A desktop chess game for two players or against the computer, with bullet, blitz and rapid clocks. The rules engine has no dependency, and the opponent is a minimax search with alpha-beta pruning. The interface speaks French, English and Arabic, right to left included.',
    highlightsLabel: 'Inside',
    highlights: ['Three difficulty levels', 'move history and undo', 'automated tests'],
    technologies: ['C++20', 'SFML 3', 'CMake'],
    categories: ['software'],
    image: { file: 'roque-chess', alt: 'A game in progress on a wooden board, with clocks and the move list' },
    featured: true,
  },
  {
    repository: 'modular-arithmetic-crypto',
    title: 'Modular arithmetic on large integers',
    description:
      'The layer public-key cryptography runs on: products and powers modulo n without dividing by n, then primality tests. Every algorithm is checked against a reference computation.',
    highlightsLabel: 'Algorithms',
    highlights: ['Barrett', 'Montgomery', 'square-and-multiply', 'Fermat', 'Solovay-Strassen', 'Miller-Rabin'],
    technologies: ['Python', 'No crypto library'],
    categories: ['cryptography'],
    art: 'modular',
  },
  {
    repository: '2048-forge',
    title: '2048 with an agent that learns',
    description:
      'A 2048 in C where tiles heat up like steel with every merge. Play alone, race the machine, or watch a neural network learn the game live with deep Q-learning. It grew out of a group project.',
    highlightsLabel: 'The agent after 8 minutes of training',
    highlights: ['Reaches 1024 in 53% of games', '2048 in 13%'],
    technologies: ['C', 'SDL2', 'Python', 'PyTorch'],
    categories: ['software'],
    image: { file: '2048-forge', alt: 'The training screen, with the average score rising and a replayed game' },
  },
  {
    repository: 'Portfolio',
    title: 'This website',
    description:
      'A single-page site with a working Enigma in 3D, a searchable knowledge base and a terminal. It ships a strict Content Security Policy and self-hosted fonts, and deploys through GitHub Actions.',
    technologies: ['React', 'Three.js', 'Vite', 'CSS'],
    categories: ['software'],
    image: { file: 'Portfolio', alt: 'The top of this website, with the 3D Enigma machine' },
    demo: 'https://adr-zero1.github.io/Portfolio/',
  },
];

export const skippedRepositories = ['terminal-setup'];
