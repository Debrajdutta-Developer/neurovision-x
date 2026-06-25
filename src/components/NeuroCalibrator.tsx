import React, { useRef, useEffect } from 'react';
import { useNeuro } from '../context/NeuroContext';
import { Sliders, Sparkles, Syringe } from 'lucide-react';

export const NeuroCalibrator: React.FC = () => {
  const { calibrators, updateCalibrator, doses, injectDose } = useNeuro();

  // Create individual refs for calibrator wave canvases
  const canvasRefs = {
    visual: useRef<HTMLCanvasElement | null>(null),
    motor: useRef<HTMLCanvasElement | null>(null),
    auditory: useRef<HTMLCanvasElement | null>(null),
    cognitive: useRef<HTMLCanvasElement | null>(null),
    memory: useRef<HTMLCanvasElement | null>(null),
  };

  // Setup animated waves for each calibrator
  useEffect(() => {
    let animationId: number;
    let offset = 0;

    const renderWaves = () => {
      offset += 0.1;

      Object.entries(canvasRefs).forEach(([key, ref]) => {
        const canvas = ref.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Make canvas small and neat
        canvas.width = 120;
        canvas.height = 24;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw flat baseline
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(0, canvas.height / 2);
        ctx.lineTo(canvas.width, canvas.height / 2);
        ctx.stroke();

        // Wave characteristics depend on value
        const val = calibrators[key as keyof typeof calibrators];
        const amplitude = (val / 100) * 8; // Max amplitude 8px
        const frequency = 0.05 + (val / 100) * 0.18; // Max freq multiplier

        ctx.strokeStyle = key === 'visual' ? 'var(--neon-cyan)' :
                          key === 'motor' ? 'var(--neon-magenta)' :
                          key === 'auditory' ? 'var(--neon-green)' :
                          key === 'cognitive' ? 'var(--neon-amber)' : 'var(--neon-purple)';
        
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        for (let x = 0; x < canvas.width; x++) {
          const y = canvas.height / 2 + Math.sin(x * frequency - offset) * amplitude;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      });

      animationId = requestAnimationFrame(renderWaves);
    };

    renderWaves();

    return () => cancelAnimationFrame(animationId);
  }, [calibrators]);

  return (
    <div className="glass-panel" style={{
      padding: '20px',
      borderRadius: '8px',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      gap: '20px',
    }}>
      {/* 1. Sensory Calibrators */}
      <div>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid var(--border-color)',
          paddingBottom: '8px',
          marginBottom: '15px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sliders size={16} className="text-glow-cyan" style={{ color: 'var(--neon-cyan)' }} />
            <h3 className="font-mono" style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '1px' }}>
              Sensory Calibrations
            </h3>
          </div>
          <span className="font-mono" style={{ fontSize: '9px', color: 'var(--text-muted)' }}>
            CHANNEL_ALIGN
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {(Object.keys(calibrators) as Array<keyof typeof calibrators>).map((key) => {
            const val = calibrators[key];
            const color = key === 'visual' ? 'var(--neon-cyan)' :
                          key === 'motor' ? 'var(--neon-magenta)' :
                          key === 'auditory' ? 'var(--neon-green)' :
                          key === 'cognitive' ? 'var(--neon-amber)' : 'var(--neon-purple)';

            return (
              <div key={key} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }} className="font-mono">
                  <span style={{ fontSize: '11px', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
                    {key} Channel
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {/* Tiny Oscillating Canvas */}
                    <div style={{ width: '80px', height: '16px', opacity: 0.8 }}>
                      <canvas ref={canvasRefs[key]} style={{ width: '100%', height: '100%', display: 'block' }} />
                    </div>
                    <span style={{ fontSize: '11px', color, fontWeight: 'bold', width: '32px', textAlign: 'right' }}>
                      {val}%
                    </span>
                  </div>
                </div>

                <input
                  type="range"
                  min="0"
                  max="100"
                  value={val}
                  onChange={(e) => updateCalibrator(key, parseInt(e.target.value))}
                  style={{
                    width: '100%',
                    accentColor: color,
                    height: '4px',
                    backgroundColor: 'var(--bg-element)',
                    border: 'none',
                    borderRadius: '2px',
                    cursor: 'pointer'
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Neuro-chemical Dose Injector */}
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid var(--border-color)',
          paddingBottom: '8px',
          marginBottom: '15px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Syringe size={16} className="text-glow-magenta" style={{ color: 'var(--neon-magenta)' }} />
            <h3 className="font-mono" style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '1px' }}>
              Neuro-Dose Injectors
            </h3>
          </div>
          <span className="font-mono" style={{ fontSize: '9px', color: 'var(--text-muted)' }}>
            SOLVENT_CONC
          </span>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '12px',
          flex: 1
        }}>
          {(Object.keys(doses) as Array<keyof typeof doses>).map((type) => {
            const val = doses[type];
            const vialColor = type === 'dopamine' ? 'var(--neon-cyan)' :
                             type === 'adrenaline' ? 'var(--neon-magenta)' :
                             type === 'serotonin' ? 'var(--neon-green)' : 'var(--neon-amber)';

            return (
              <div
                key={type}
                style={{
                  backgroundColor: 'var(--bg-element)',
                  border: '1px solid var(--border-color-muted)',
                  borderRadius: '6px',
                  padding: '10px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '10px'
                }}
              >
                {/* Fluid canister visual */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }} className="font-mono">
                    <span style={{ fontSize: '10px', textTransform: 'uppercase', fontWeight: '600' }}>{type}</span>
                    <span style={{ fontSize: '10px', color: vialColor }}>{val}%</span>
                  </div>

                  {/* VIAL CONTAINER FILLED GRADIENT */}
                  <div style={{
                    height: '14px',
                    width: '100%',
                    backgroundColor: 'rgba(0, 0, 0, 0.4)',
                    border: '1px solid var(--border-color-muted)',
                    borderRadius: '3px',
                    position: 'relative',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      height: '100%',
                      width: `${val}%`,
                      background: `linear-gradient(90deg, ${vialColor}4D, ${vialColor})`,
                      boxShadow: `0 0 6px ${vialColor}`,
                      transition: 'width 0.5s ease',
                      position: 'absolute',
                      left: 0,
                      top: 0
                    }} />
                    {/* Simulated Bubbles */}
                    <div className="pulse" style={{
                      position: 'absolute',
                      left: '50%',
                      top: '2px',
                      fontSize: '7px',
                      color: 'rgba(255, 255, 255, 0.3)',
                      fontFamily: 'monospace',
                      pointerEvents: 'none'
                    }}>
                      o . o
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => injectDose(type)}
                  className="btn-cyber"
                  style={{
                    width: '100%',
                    fontSize: '9px',
                    padding: '4px',
                    border: `1px solid ${vialColor}`,
                    color: vialColor,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '4px',
                    clipPath: 'none', // Override polygon clips for smaller buttons
                    borderRadius: '3px',
                    backgroundColor: `${vialColor}11`,
                    textShadow: 'none'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = `${vialColor}33`;
                    e.currentTarget.style.boxShadow = `0 0 8px ${vialColor}`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = `${vialColor}11`;
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  <Sparkles size={10} />
                  INJECT
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
