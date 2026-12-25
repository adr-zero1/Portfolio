export const SIZE = 26;

const code = (letter) => letter.charCodeAt(0) - 65;
export const letterOf = (index) => String.fromCharCode(65 + index);
const wrap = (index) => ((index % SIZE) + SIZE) % SIZE;

const rotor = (wiring, notch) => {
  const forward = [...wiring].map(code);
  const backward = [];
  forward.forEach((to, from) => {
    backward[to] = from;
  });
  return { forward, backward, notch: code(notch) };
};

export const rotors = [
  rotor('EKMFLGDQVZNTOWYHXUSPAIBRCJ', 'Q'),
  rotor('AJDKSIRUXBLHWTMCQGZNPYFVOE', 'E'),
  rotor('BDFHJLCPRTXVZNYEIWGAKMUSQO', 'V'),
];

export const reflector = [...'YRUHQSLDPXNGOKMIEBFZCWVJAT'].map(code);

const [, middleRotor, rightRotor] = rotors;

const advance = ([left, middle, right]) => {
  const carryLeft = middle === middleRotor.notch;
  const carryMiddle = carryLeft || right === rightRotor.notch;
  return [
    wrap(left + (carryLeft ? 1 : 0)),
    wrap(middle + (carryMiddle ? 1 : 0)),
    wrap(right + 1),
  ];
};

export const through = (wiring, position, contact) =>
  wrap(wiring[wrap(contact + position)] - position);

const traceLetter = (contact, positions) => {
  const hops = [contact];
  const push = (next) => hops.push(next);
  const last = () => hops[hops.length - 1];
  for (let i = 2; i >= 0; i -= 1) push(through(rotors[i].forward, positions[i], last()));
  push(reflector[last()]);
  for (let i = 0; i <= 2; i += 1) push(through(rotors[i].backward, positions[i], last()));
  return hops;
};

export const lettersOnly = (text) =>
  text
    .normalize('NFD')
    .toUpperCase()
    .replace(/[^A-Z]/g, '');

export const encipher = (text) => {
  let positions = [0, 0, 0];
  let hops = null;
  let cipher = '';
  for (const letter of lettersOnly(text)) {
    positions = advance(positions);
    hops = traceLetter(code(letter), positions);
    cipher += letterOf(hops[hops.length - 1]);
  }
  return { cipher, positions, hops };
};

export const inGroups = (cipher) => cipher.replace(/(.{5})(?=.)/g, '$1 ');
