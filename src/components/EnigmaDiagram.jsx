import { SIZE, reflector, rotors, through } from '../lib/enigma';

const COLUMN = 48;
const ROW = 7;
const WIDTH = COLUMN * 4.4;
const contacts = Array.from({ length: SIZE }, (_, i) => i);
const xOf = (stage) => WIDTH - stage * COLUMN - 8;
const yOf = (contact) => contact * ROW + 6;

const EnigmaDiagram = ({ positions, hops }) => {
  const way = (list, from) =>
    list.map((contact, i) => `${xOf(Math.abs(from - i))},${yOf(contact)}`).join(' ');

  return (
    <svg className="diagram" viewBox={`0 0 ${WIDTH} ${SIZE * ROW + 5}`} aria-hidden="true">
      {[2, 1, 0].map((index, stage) =>
        contacts.map((contact) => (
          <line
            key={`${index}-${contact}`}
            x1={xOf(stage)}
            y1={yOf(contact)}
            x2={xOf(stage + 1)}
            y2={yOf(through(rotors[index].forward, positions[index], contact))}
          />
        )),
      )}
      {contacts
        .filter((contact) => contact < reflector[contact])
        .map((contact) => (
          <path
            key={contact}
            d={`M${xOf(3)} ${yOf(contact)}Q${xOf(3) - 40} ${(yOf(contact) + yOf(reflector[contact])) / 2} ${xOf(3)} ${yOf(reflector[contact])}`}
          />
        ))}
      {hops && (
        <>
          <polyline className="is-in" points={way(hops.slice(0, 4), 0)} />
          <polyline className="is-out" points={way(hops.slice(4), 3)} />
        </>
      )}
    </svg>
  );
};

export default EnigmaDiagram;
