import { useMemo, useEffect, useRef, useState, useCallback } from 'react';

function buildGroups(text) {
  const lines = text.split('\n');
  const groups = [];
  let globalIdx = 0, gi = 0;
  lines.forEach((line, lineIdx) => {
    let posInLine = 0;
    (line.match(/\S+|\s+/g) ?? []).forEach((seg) => {
      groups.push({
        type: /^\s/.test(seg) ? 'space' : 'word',
        chars: seg.split('').map((c) => ({
          char: c,
          globalIdx: globalIdx++,
          posInLine: posInLine++,
          lineIdx,
        })),
        lineIdx,
        gi: gi++,
      });
    });
    if (lineIdx < lines.length - 1)
      groups.push({ type: 'newline', chars: [], lineIdx, gi: gi++ });
  });
  return { groups, totalVisible: globalIdx };
}

function rawDelay(c, mode, vli) {
  const S = 0.1;
  if (mode === 'inPlace') return 0;
  if (mode === 'multiLine' && vli) return (vli.charVLPos.get(c.globalIdx) ?? 0) * S;
  return c.globalIdx * S;
}

function scaledTiming(rawD, maxRaw, duration) {
  if (maxRaw <= 0) return { delay: 0, charDur: duration };
  return { charDur: duration * 0.5, delay: (rawD * (duration * 0.5)) / maxRaw };
}

function getAppear(c, mode) {
  const e = c.globalIdx % 2 === 0;
  if (mode === 'inPlace') return e ? 'smt-ap-c-a' : 'smt-ap-c-b';
  return e ? 'smt-ap-bl-a' : 'smt-ap-bl-b';
}

function buildKF(color, intensity) {
  const n = (Math.max(1, Math.min(20, intensity)) - 1) / 19;
  const r = (v) => +v.toFixed(2);
  const peakB = Math.round(6 + n * 200);
  const initB = Math.round(2 + n * 70);
  const layers = 1 + Math.round(n * 3);
  const stack = (blur) =>
    Array.from({ length: layers }, (_, i) => `0 0 ${Math.round((blur * (i + 1)) / layers)}px ${color}`).join(',');
  const peak = stack(peakB);
  const init = stack(initB);
  const d = 0.7 + n * 0.8;
  const ic = r(1.3 + n * 0.5);
  const ic2 = r(1.15 + n * 0.35);
  return `
@keyframes smt-ap-c-a{from{opacity:0;text-shadow:${init};transform:scale(${ic})}40%{text-shadow:${peak}}to{opacity:1;text-shadow:0 0 0 ${color};transform:none}}
@keyframes smt-ap-c-b{from{opacity:0;text-shadow:${init};transform:scale(${ic2})}40%{text-shadow:${peak}}to{opacity:1;text-shadow:0 0 0 ${color};transform:none}}
@keyframes smt-ap-bl-a{from{opacity:0;text-shadow:${init};transform:translate3d(${r(-15*d)}rem,${r(8*d)}rem,0) rotate(40deg) skewX(-70deg) scale(0.7)}40%{text-shadow:${peak}}to{opacity:1;text-shadow:0 0 0 ${color};transform:none}}
@keyframes smt-ap-bl-b{from{opacity:0;text-shadow:${init};transform:translate3d(${r(-18*d)}rem,${r(8*d)}rem,0) rotate(40deg) skewX(70deg) scale(0.5)}40%{text-shadow:${peak}}to{opacity:1;text-shadow:0 0 0 ${color};transform:none}}
`;
}

const DEFAULTS = {
  text: 'ABOVE',
  color: '#ffffff',
  intensity: 7,
  duration: 2,
  animationMode: 'inPlace',
};

export default function SmokyText(userProps) {
  const { text, color, intensity, duration, animationMode } = { ...DEFAULTS, ...userProps };

  const kfEl = useRef(null);
  useEffect(() => {
    kfEl.current = document.createElement('style');
    document.head.appendChild(kfEl.current);
    return () => { kfEl.current?.remove(); kfEl.current = null; };
  }, []);
  useEffect(() => {
    if (kfEl.current) kfEl.current.textContent = buildKF(color, intensity);
  }, [color, intensity]);

  const { groups } = useMemo(() => buildGroups(text), [text]);

  const maxRaw = useMemo(() => {
    let m = 0;
    groups.forEach((g) => g.chars.forEach((c) => {
      const d = rawDelay(c, animationMode, null);
      if (d > m) m = d;
    }));
    return m;
  }, [groups, animationMode]);

  const [phase, setPhase] = useState('hidden');
  const tRef = useRef([]);
  const clear = () => { tRef.current.forEach(clearTimeout); tRef.current = []; };
  const later = (fn, ms) => tRef.current.push(setTimeout(fn, ms));

  const runAppear = useCallback(() => {
    clear();
    setPhase('hidden');
    later(() => {
      setPhase('appearing');
      later(() => setPhase('visible'), duration * 1000 + 200);
    }, 80);
  }, [duration]);

  useEffect(() => { runAppear(); return clear; }, [text, color, intensity, runAppear]);

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ color: 'transparent', userSelect: 'none', backfaceVisibility: 'hidden' }}>
        {groups.map((group) => {
          if (group.type === 'newline') return <br key={group.gi} />;
          if (group.type === 'space') return (
            <span key={group.gi} style={{ display: 'inline', whiteSpace: 'pre' }}> </span>
          );
          return (
            <span key={group.gi} style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>
              {group.chars.map((c) => {
                const base = { display: 'inline-block', textShadow: `0 0 0 ${color}` };
                if (phase === 'hidden') return <span key={c.globalIdx} style={{ ...base, opacity: 0 }}>{c.char}</span>;
                if (phase === 'visible') return <span key={c.globalIdx} style={{ ...base, opacity: 1 }}>{c.char}</span>;
                if (phase === 'appearing') {
                  const rd = rawDelay(c, animationMode, null);
                  const { delay, charDur } = scaledTiming(rd, maxRaw, duration);
                  const anim = getAppear(c, animationMode);
                  return (
                    <span key={c.globalIdx} style={{ ...base, animation: `${anim} ${charDur}s ${delay}s cubic-bezier(0,0,0.58,1) both` }}>
                      {c.char}
                    </span>
                  );
                }
                return null;
              })}
            </span>
          );
        })}
      </div>
    </div>
  );
}
