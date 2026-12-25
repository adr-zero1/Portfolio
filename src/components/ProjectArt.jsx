import { powerTrace } from '../lib/power';
import './ProjectArt.css';

const blocks = [
  ['ecdsa', 'eddsa', 'ecdsa'],
  ['eddsa', 'ecdsa', 'eddsa'],
  ['ecdsa', 'ecdsa', 'eddsa'],
];
const labels = { ecdsa: 'ECDSA', eddsa: 'EdDSA' };

const BASE = 3;
const EXPONENT = 13;
const MODULUS = 97;
const trace = powerTrace(BASE, EXPONENT, MODULUS);
const answer = trace.at(-1).value;

const BlockchainArt = () => (
  <div
    className="art art-chain"
    role="img"
    aria-label="Three linked blocks, each holding both ECDSA and EdDSA transactions"
  >
    {blocks.map((transactions, i) => (
      <div key={i} className="art-block">
        {transactions.map((scheme, j) => (
          <span key={j} className={`art-tx is-${scheme}`}>
            {labels[scheme]}
          </span>
        ))}
      </div>
    ))}
  </div>
);

const ModularArt = () => (
  <div
    className="art art-power"
    role="img"
    aria-label={`Square-and-multiply computing ${BASE} to the power ${EXPONENT} modulo ${MODULUS}, which gives ${answer}`}
  >
    <p>
      {BASE}
      <sup>{EXPONENT}</sup> mod {MODULUS} = <strong>{answer}</strong>
    </p>
    <ol>
      {trace.map(({ bit, squared, value }, i) => (
        <li key={i} className={bit === '1' ? 'is-one' : ''}>
          <b>{bit}</b>
          <span>x² = {squared}</span>
          <span>{bit === '1' ? `·${BASE} = ${value}` : 'keep'}</span>
        </li>
      ))}
    </ol>
  </div>
);

const art = { blockchain: BlockchainArt, modular: ModularArt };

const ProjectArt = ({ id }) => {
  const Art = art[id];
  return Art ? <Art /> : null;
};

export default ProjectArt;
