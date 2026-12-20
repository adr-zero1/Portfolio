export const projects = [
  {
    name: 'blockchain-ecdsa-eddsa',
    description:
      'A minimal blockchain where ECDSA (secp256k1) and EdDSA (Ed25519) transactions share the same block. The curve arithmetic is written from scratch and validated against the official RFC test vectors.',
    topicsLabel: 'Attacks included',
    topics: ['Nonce reuse', 'Signature malleability', 'Replay', 'Discrete log on small curves'],
    language: 'Python',
    link: 'https://github.com/adr-zero1/blockchain-ecdsa-eddsa',
  },
  {
    name: 'modular-arithmetic-crypto',
    description:
      'Fast modular arithmetic on large integers, the layer public-key cryptography runs on. Every algorithm is checked against a reference computation.',
    topicsLabel: 'Algorithms',
    topics: ['Barrett', 'Montgomery', 'Square-and-multiply', 'Fermat', 'Solovay-Strassen', 'Miller-Rabin'],
    language: 'Python',
    link: 'https://github.com/adr-zero1/modular-arithmetic-crypto',
  },
];
