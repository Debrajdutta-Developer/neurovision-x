import React, { useRef, useEffect } from 'react';
import { useNeuro } from '../context/NeuroContext';
import { Heart, Activity, AlertTriangle, Thermometer, ShieldAlert } from 'lucide-react';

export const BioTelemetry: React.FC = () => {
  const { heartRate, coreTemp, latency, syncRate, systemStatus, lobes } = useNeuro();

  const ecgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const eegCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // ECG points tracker
  const ecgHistoryRef = useRef<number[]>([]);
  const ecgIndexRef = useRef(0);

  // EEG frequencies tracker
  const eegOffsetRef = useRef(0);

  // ECG Wave formulation
  useEffect(() => {
    const canvas = ecgCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 240;
    canvas.height = 70;

    // Initialize ecg history with zeros (middle line)
    ecgHistoryRef.current = Array(canvas.width).fill(canvas.height / 2);

    let animationId: number;

    const renderECG = () => {
      ctx.fillStyle = '#060709';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw faint background grid
      ctx.strokeStyle = 'rgba(0, 255, 102, 0.05)';
      ctx.lineWidth = 0.5;
      const ecgGrid = 10;
      for (let x = 0; x < canvas.width; x += ecgGrid) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += ecgGrid) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // Generate ECG value
      // Rate is in beats per minute, convert to frames per beat
      const fps = 60;
      const framesPerBeat = Math.round((60 / heartRate) * fps);
      const beatIndex = ecgIndexRef.current % framesPerBeat;

      let value = canvas.height / 2; // baseline

      // Simulating PQRST waveform
      // P wave (small bump)
      if (beatIndex > framesPerBeat * 0.1 && beatIndex < framesPerBeat * 0.25) {
        const pProgress = (beatIndex - framesPerBeat * 0.1) / (framesPerBeat * 0.15);
        value -= Math.sin(pProgress * Math.PI) * 4;
      }
      // Q wave (small drop)
      else if (beatIndex >= framesPerBeat * 0.25 && beatIndex < framesPerBeat * 0.28) {
        const qProgress = (beatIndex - framesPerBeat * 0.25) / (framesPerBeat * 0.03);
        value += qProgress * 3;
      }
      // R wave (main tall spike)
      else if (beatIndex >= framesPerBeat * 0.28 && beatIndex < framesPerBeat * 0.33) {
        const rProgress = (beatIndex - framesPerBeat * 0.28) / (framesPerBeat * 0.05);
        if (rProgress < 0.4) {
          value -= (rProgress / 0.4) * 28;
        } else {
          value -= 28 - ((rProgress - 0.4) / 0.6) * 33;
        }
      }
      // S wave (deep negative dip)
      else if (beatIndex >= framesPerBeat * 0.33 && beatIndex < framesPerBeat * 0.36) {
        const sProgress = (beatIndex - framesPerBeat * 0.33) / (framesPerBeat * 0.03);
        value += 5 - sProgress * 8;
      }
      // T wave (moderate bump)
      else if (beatIndex >= framesPerBeat * 0.45 && beatIndex < framesPerBeat * 0.65) {
        const tProgress = (beatIndex - framesPerBeat * 0.45) / (framesPerBeat * 0.2);
        value -= Math.sin(tProgress * Math.PI) * 8;
      }
      // U wave (tiny bump)
      else if (beatIndex >= framesPerBeat * 0.7 && beatIndex < framesPerBeat * 0.8) {
        const uProgress = (beatIndex - framesPerBeat * 0.7) / (framesPerBeat * 0.1);
        value -= Math.sin(uProgress * Math.PI) * 1.5;
      }

      // Add a tiny bit of noise
      value += (Math.random() - 0.5) * 0.6;

      // Update history (shift and append)
      ecgHistoryRef.current.shift();
      ecgHistoryRef.current.push(value);

      // Draw the wave line
      ctx.strokeStyle = 'var(--neon-green)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, ecgHistoryRef.current[0]);
      for (let i = 1; i < ecgHistoryRef.current.length; i++) {
        ctx.lineTo(i, ecgHistoryRef.current[i]);
      }
      ctx.stroke();

      // Glowing dot at the leading edge
      const lastVal = ecgHistoryRef.current[ecgHistoryRef.current.length - 1];
      ctx.fillStyle = 'var(--neon-green)';
      ctx.beginPath();
      ctx.arc(canvas.width - 2, lastVal, 3, 0, Math.PI * 2);
      ctx.fill();

      ecgIndexRef.current++;
      animationId = requestAnimationFrame(renderECG);
    };

    renderECG();

    return () => cancelAnimationFrame(animationId);
  }, [heartRate]);

  // EEG Brain Wave Canvas formulation
  useEffect(() => {
    const canvas = eegCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 240;
    canvas.height = 70;

    let animationId: number;

    const renderEEG = () => {
      ctx.fillStyle = '#060709';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      eegOffsetRef.current += 0.05;
      const offset = eegOffsetRef.current;

      // Draw active brainwaves based on lobe status or overdrive
      const hasOverload = Object.values(lobes).some(l => l.status === 'OVERLOADED');

      // Delta (0.5-4Hz) - deep sleep/unconscious
      // Theta (4-8Hz) - deep meditation/relax
      // Alpha (8-12Hz) - calm alertness
      // Beta (12-30Hz) - active thinking
      // Gamma (30-100Hz) - high processing/overdrive

      // 1. Beta Wave (Cyan) - always active
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.4)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x < canvas.width; x++) {
        const y = canvas.height / 2 + Math.sin(x * 0.15 - offset * 4) * 8 + Math.cos(x * 0.05 - offset) * 3;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // 2. Alpha Wave (Purple) - relaxation
      ctx.strokeStyle = 'rgba(189, 0, 255, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x < canvas.width; x++) {
        const y = canvas.height / 2 + Math.sin(x * 0.07 - offset * 2) * 12 + Math.sin(x * 0.02 - offset * 0.5) * 5;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // 3. Gamma Wave (Magenta) - high activity/overdrive
      ctx.strokeStyle = hasOverload ? 'rgba(255, 0, 85, 0.8)' : 'rgba(255, 0, 85, 0.2)';
      ctx.lineWidth = hasOverload ? 1.5 : 0.8;
      ctx.beginPath();
      const gammaAmp = hasOverload ? 18 : 3;
      const gammaSpeed = hasOverload ? 10 : 6;
      for (let x = 0; x < canvas.width; x++) {
        const y = canvas.height / 2 + Math.sin(x * 0.42 - offset * gammaSpeed) * gammaAmp + Math.cos(x * 0.25 - offset * 2) * 2;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      animationId = requestAnimationFrame(renderEEG);
    };

    renderEEG();

    return () => cancelAnimationFrame(animationId);
  }, [lobes]);

  return (
    <div className="glass-panel" style={{
      padding: '20px',
      borderRadius: '8px',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      gap: '15px'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '1px solid var(--border-color)',
        paddingBottom: '8px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Activity size={16} className="text-glow-cyan" style={{ color: 'var(--neon-cyan)' }} />
          <h3 className="font-mono" style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Biometrics & Waves
          </h3>
        </div>
        <span className="font-mono" style={{
          fontSize: '9px',
          color: systemStatus === 'OVERLOAD' ? 'var(--neon-magenta)' :
                 systemStatus === 'SYNCHRONIZED' ? 'var(--neon-cyan)' : 'var(--neon-amber)'
        }}>
          STATUS: {systemStatus}
        </span>
      </div>

      {/* Grid of numbers */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '10px'
      }}>
        {/* Heart Rate Indicator */}
        <div style={{
          backgroundColor: 'var(--bg-element)',
          border: '1px solid var(--border-color-muted)',
          borderRadius: '6px',
          padding: '10px',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <Heart size={14} style={{
            position: 'absolute',
            right: '10px',
            top: '10px',
            color: heartRate > 100 ? 'var(--neon-magenta)' : 'var(--neon-green)',
            animation: heartRate > 100 ? 'cyber-pulse 0.4s infinite' : 'cyber-pulse 1.2s infinite'
          }} />
          <span className="font-mono" style={{ fontSize: '9px', color: 'var(--text-muted)' }}>CORTEX PULSE</span>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', marginTop: '4px' }}>
            <span className="font-mono" style={{
              fontSize: '22px',
              fontWeight: 'bold',
              color: heartRate > 100 ? 'var(--neon-magenta)' : 'var(--text-primary)'
            }}>{heartRate}</span>
            <span className="font-mono" style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>BPM</span>
          </div>
        </div>

        {/* Sync Rate */}
        <div style={{
          backgroundColor: 'var(--bg-element)',
          border: '1px solid var(--border-color-muted)',
          borderRadius: '6px',
          padding: '10px',
          position: 'relative'
        }}>
          <ShieldAlert size={14} style={{
            position: 'absolute',
            right: '10px',
            top: '10px',
            color: 'var(--neon-cyan)'
          }} />
          <span className="font-mono" style={{ fontSize: '9px', color: 'var(--text-muted)' }}>NEURAL INTEGRITY</span>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', marginTop: '4px' }}>
            <span className="font-mono" style={{
              fontSize: '22px',
              fontWeight: 'bold',
              color: syncRate > 90 ? 'var(--neon-green)' : syncRate > 60 ? 'var(--neon-cyan)' : 'var(--neon-magenta)'
            }}>{syncRate}%</span>
            <span className="font-mono" style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>SYNC</span>
          </div>
        </div>

        {/* Core Temperature */}
        <div style={{
          backgroundColor: 'var(--bg-element)',
          border: '1px solid var(--border-color-muted)',
          borderRadius: '6px',
          padding: '10px',
          position: 'relative'
        }}>
          <Thermometer size={14} style={{
            position: 'absolute',
            right: '10px',
            top: '10px',
            color: coreTemp > 38 ? 'var(--neon-magenta)' : 'var(--neon-amber)'
          }} />
          <span className="font-mono" style={{ fontSize: '9px', color: 'var(--text-muted)' }}>CEREBRAL TEMP</span>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', marginTop: '4px' }}>
            <span className="font-mono" style={{
              fontSize: '22px',
              fontWeight: 'bold',
              color: coreTemp > 38 ? 'var(--neon-magenta)' : 'var(--text-primary)'
            }}>{coreTemp}</span>
            <span className="font-mono" style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>°C</span>
          </div>
        </div>

        {/* Latency */}
        <div style={{
          backgroundColor: 'var(--bg-element)',
          border: '1px solid var(--border-color-muted)',
          borderRadius: '6px',
          padding: '10px',
          position: 'relative'
        }}>
          <AlertTriangle size={14} style={{
            position: 'absolute',
            right: '10px',
            top: '10px',
            color: latency > 5 ? 'var(--neon-magenta)' : 'var(--neon-purple)'
          }} />
          <span className="font-mono" style={{ fontSize: '9px', color: 'var(--text-muted)' }}>SYNAPSE LATENCY</span>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', marginTop: '4px' }}>
            <span className="font-mono" style={{
              fontSize: '22px',
              fontWeight: 'bold',
              color: latency > 5 ? 'var(--neon-magenta)' : 'var(--neon-purple)'
            }}>{latency}</span>
            <span className="font-mono" style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>ms</span>
          </div>
        </div>
      </div>

      {/* Wave Canvases */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
        {/* ECG Wave Visualizer */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
          <span className="font-mono" style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>CORTEX PULSE WAVE (ECG)</span>
          <div style={{
            borderRadius: '4px',
            border: '1px solid var(--border-color-muted)',
            overflow: 'hidden',
            backgroundColor: '#060709',
            height: '70px'
          }}>
            <canvas ref={ecgCanvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
          </div>
        </div>

        {/* EEG Wave Analyzer */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
          <span className="font-mono" style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>SYNAPSE ACTIVITY SPECTRUM (EEG)</span>
          <div style={{
            borderRadius: '4px',
            border: '1px solid var(--border-color-muted)',
            overflow: 'hidden',
            backgroundColor: '#060709',
            height: '70px'
          }}>
            <canvas ref={eegCanvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
          </div>
        </div>
      </div>
    </div>
  );
};
