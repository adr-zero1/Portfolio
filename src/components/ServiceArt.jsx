import { encipher } from '../lib/enigma';
import './ServiceArt.css';

const PLAIN = 'BREAKLEARNBUILD';
const { cipher } = encipher(PLAIN);

const layers = [
  { id: 'data', label: 'Data' },
  { id: 'api', label: 'API' },
  { id: 'interface', label: 'Interface' },
];

const wave = Array.from({ length: 34 }, (_, i) =>
  Math.round(22 + 60 * Math.abs(Math.sin(i * 0.9) * Math.cos(i * 0.37 + 0.6))),
);

const SecurityArt = () => (
  <div
    className="scene scene-security"
    role="img"
    aria-label="Encrypted letters that turn into the words break, learn, build"
  >
    {[...PLAIN].map((letter, i) => (
      <span key={i} className="tile" style={{ '--i': i }}>
        <span>{cipher[i]}</span>
        <span>{letter}</span>
      </span>
    ))}
  </div>
);

const WebArt = () => (
  <div
    className="scene scene-web"
    role="img"
    aria-label="Three stacked layers of a web application: interface, API and data"
  >
    <div className="stack">
      {layers.map(({ id }, i) => (
        <div key={id} className={`sheet sheet-${id}`} style={{ '--i': i }}>
          {id === 'data' && Array.from({ length: 12 }, (_, k) => <i key={k} />)}
          {id === 'api' && (
            <>
              <b>GET</b>
              <b>POST</b>
              <b>200</b>
            </>
          )}
          {id === 'interface' && (
            <>
              <i />
              <i />
              <i />
              <i />
            </>
          )}
        </div>
      ))}
    </div>
    <ul>
      {layers.toReversed().map(({ id, label }) => (
        <li key={id} className={`is-${id}`}>
          {label}
        </li>
      ))}
    </ul>
  </div>
);

const VideoArt = () => (
  <div
    className="scene scene-video"
    role="img"
    aria-label="A vertical video with captions, above its editing timeline"
  >
    <div className="phone">
      <i />
      <p>
        <span>Every</span> <span>cut</span> <span>has a</span> <span>reason</span>
      </p>
    </div>
    <div className="timeline">
      <div className="track track-video">
        <i />
        <i />
        <i />
      </div>
      <div className="track track-text">
        <i />
        <i />
      </div>
      <div className="track track-audio">
        {wave.map((height, i) => (
          <i key={i} style={{ height: `${height}%` }} />
        ))}
      </div>
      <span className="playhead" />
    </div>
  </div>
);

const art = { security: SecurityArt, web: WebArt, video: VideoArt };

const ServiceArt = ({ id }) => {
  const Art = art[id];
  return <Art />;
};

export default ServiceArt;
