function seeded(seed) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

function makeSpecks(count, seed, config) {
  const random = seeded(seed);
  return Array.from({ length: count }, (_, index) => {
    const left = 4 + random() * 92;
    const size = config.minSize + random() * (config.maxSize - config.minSize);
    const duration = config.minDuration + random() * (config.maxDuration - config.minDuration);
    const height = config.leaf ? size * 0.62 : config.tall ? size * 34 : size;
    return {
      id: index,
      style: {
        left: left + '%',
        width: size + 'px',
        height: height + 'px',
        animationDuration: duration + 's',
        animationDelay: '-' + (random() * duration).toFixed(2) + 's',
        opacity: (config.minOpacity + random() * (config.maxOpacity - config.minOpacity)).toFixed(2)
      }
    };
  });
}

const EMBERS = makeSpecks(10, 7391, { minSize: 2, maxSize: 4, minDuration: 12, maxDuration: 22, minOpacity: 0.3, maxOpacity: 0.8 });
const DROPS = makeSpecks(46, 2153, { minSize: 1, maxSize: 1.6, minDuration: 0.9, maxDuration: 1.9, minOpacity: 0.25, maxOpacity: 0.6, tall: true });
const MOTES = makeSpecks(12, 4211, { minSize: 2, maxSize: 4, minDuration: 18, maxDuration: 30, minOpacity: 0.15, maxOpacity: 0.4 });
const LEAVES = makeSpecks(11, 8642, { minSize: 7, maxSize: 14, minDuration: 14, maxDuration: 26, minOpacity: 0.2, maxOpacity: 0.5, leaf: true });

export default function Scene({ room }) {
  if (room === 'rainy') {
    return (
      <div className="scene scene--rainy" aria-hidden="true">
        <span className="rain-glow" />
        <span className="rain-haze" />
        {DROPS.map((drop) => (
          <span key={drop.id} className="drop" style={drop.style} />
        ))}
      </div>
    );
  }

  if (room === 'forest') {
    return (
      <div className="scene scene--forest" aria-hidden="true">
        <span className="canopy canopy--1" />
        <span className="canopy canopy--2" />
        <span className="canopy canopy--3" />
        <span className="beam beam--1" />
        <span className="beam beam--2" />
        {MOTES.map((mote) => (
          <span key={mote.id} className="mote" style={mote.style} />
        ))}
        {LEAVES.map((leaf) => (
          <span key={leaf.id} className="leaf" style={leaf.style} />
        ))}
      </div>
    );
  }

  if (room === 'minimal') {
    return (
      <div className="scene scene--minimal" aria-hidden="true">
        <span className="halo" />
        <span className="rule-grid" />
      </div>
    );
  }

  return (
    <div className="scene scene--cozy" aria-hidden="true">
      <span className="orb orb--1" />
      <span className="orb orb--2" />
      <span className="orb orb--3" />
      {EMBERS.map((ember) => (
        <span key={ember.id} className="ember" style={ember.style} />
      ))}
    </div>
  );
}
