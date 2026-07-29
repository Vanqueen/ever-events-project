import { useEffect, useRef, useState } from 'react';
import { useApp } from '../lib/AppContext';
import { Volume2, VolumeX } from 'lucide-react';

export default function AmbientSound() {
  const { lang } = useApp();
  const [playing, setPlaying] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const nodesRef = useRef<OscillatorNode[]>([]);
  const lfoRef = useRef<OscillatorNode | null>(null);

  const label = lang === 'fr' ? 'Ambiance sonore' : 'Ambient sound';

  const buildAudio = () => {
    if (ctxRef.current) return;
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    ctxRef.current = ctx;

    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    masterGainRef.current = master;

    // Reverb convolver (simulated with delay network)
    const convolver = ctx.createConvolver();
    const reverbLen = ctx.sampleRate * 3;
    const reverbBuf = ctx.createBuffer(2, reverbLen, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = reverbBuf.getChannelData(ch);
      for (let i = 0; i < reverbLen; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / reverbLen, 2.5);
      }
    }
    convolver.buffer = reverbBuf;
    const reverbGain = ctx.createGain();
    reverbGain.gain.value = 0.35;
    convolver.connect(reverbGain);
    reverbGain.connect(master);

    // Soft low-pass filter for warmth
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    filter.Q.value = 0.5;
    filter.connect(master);
    filter.connect(convolver);

    // Gentle piano-like tones — pentatonic scale, very soft
    const notes = [261.63, 329.63, 392.00, 493.88, 523.25]; // C4 E4 G4 B4 C5
    const playNote = (freq: number, time: number, duration: number) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;

      // Harmonic overtone for piano-like timbre
      const osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.value = freq * 2;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0, time);
      env.gain.linearRampToValueAtTime(0.06, time + 0.02);
      env.gain.exponentialRampToValueAtTime(0.001, time + duration);

      osc.connect(env);
      osc2.connect(env);
      env.connect(filter);

      osc.start(time);
      osc2.start(time);
      osc.stop(time + duration);
      osc2.stop(time + duration);
      nodesRef.current.push(osc, osc2);
    };

    // Schedule gentle arpeggiated notes in a loop
    const scheduleLoop = () => {
      const now = ctx.currentTime;
      const pattern = [0, 2, 4, 1, 3, 4, 2, 0];
      const interval = 2.8;
      pattern.forEach((noteIdx, i) => {
        playNote(notes[noteIdx], now + i * interval, interval * 1.6);
      });
      // Reschedule after full pattern
      const loopDuration = pattern.length * interval;
      const timerId = window.setTimeout(scheduleLoop, loopDuration * 1000 - 500);
      nodesRef.current.push({ stop: () => clearTimeout(timerId) } as any);
    };
    scheduleLoop();

    // Very slow breath-like swell on master
    const swellLfo = ctx.createOscillator();
    swellLfo.type = 'sine';
    swellLfo.frequency.value = 0.04;
    const swellGain = ctx.createGain();
    swellGain.gain.value = 0.012;
    swellLfo.connect(swellGain);
    swellGain.connect(master.gain);
    swellLfo.start();
    lfoRef.current = swellLfo;
  };

  const toggle = () => {
    if (!ctxRef.current) {
      buildAudio();
    }
    const ctx = ctxRef.current;
    if (!ctx || !masterGainRef.current) return;

    if (ctx.state === 'suspended') ctx.resume();

    if (!playing) {
      // Fade in
      masterGainRef.current.gain.cancelScheduledValues(ctx.currentTime);
      masterGainRef.current.gain.setValueAtTime(0, ctx.currentTime);
      masterGainRef.current.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 2.5);
      setPlaying(true);
    } else {
      // Fade out
      masterGainRef.current.gain.cancelScheduledValues(ctx.currentTime);
      masterGainRef.current.gain.setValueAtTime(masterGainRef.current.gain.value, ctx.currentTime);
      masterGainRef.current.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.2);
      setPlaying(false);
    }
  };

  useEffect(() => {
    return () => {
      nodesRef.current.forEach((n) => {
        try { n.stop(); } catch { /* noop */ }
      });
      lfoRef.current?.stop();
      ctxRef.current?.close();
    };
  }, []);

  return (
    <button
      onClick={toggle}
      className="group fixed bottom-6 left-6 z-50 flex h-12 w-12 items-center justify-center rounded-full border border-cream-400/30 bg-ink-900/80 text-cream-100 backdrop-blur-md transition-all duration-500 hover:border-gold-400/60 hover:bg-ink-900 dark:border-ink-700/60 dark:bg-ink-800/80"
      aria-label={label}
      title={label}
    >
      {playing ? (
        <span className="flex items-end gap-[3px]">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className="w-[3px] rounded-full bg-gold-400"
              style={{
                animation: `soundBar 0.8s ease-in-out ${i * 0.15}s infinite alternate`,
                height: '4px',
              }}
            />
          ))}
        </span>
      ) : (
        <VolumeX size={18} className="text-cream-300 transition-colors group-hover:text-gold-400" />
      )}
      {playing && (
        <Volume2 size={0} className="hidden" />
      )}
      <style>{`
        @keyframes soundBar {
          0% { height: 4px; opacity: 0.5; }
          100% { height: 16px; opacity: 1; }
        }
      `}</style>
    </button>
  );
}
