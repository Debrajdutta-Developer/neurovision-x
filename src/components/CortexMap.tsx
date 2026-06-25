import React from 'react';
import { useNeuro } from '../context/NeuroContext';
import { Activity, ShieldAlert, Zap, Cpu } from 'lucide-react';

export const CortexMap: React.FC = () => {
  const { lobes, selectedLobeId, setSelectedLobeId, adjustLobeActivity, triggerOverdrive } = useNeuro();

  const selectedLobe = lobes[selectedLobeId];

  // Colors mapping for SVG styling
  const lobeColors: Record<string, { stroke: string; fill: string; shadow: string }> = {
    frontal: { stroke: 'var(--neon-cyan)', fill: 'rgba(0, 240, 255, 0.1)', shadow: 'rgba(0, 240, 255, 0.4)' },
    parietal: { stroke: 'var(--neon-purple)', fill: 'rgba(189, 0, 255, 0.1)', shadow: 'rgba(189, 0, 255, 0.4)' },
    occipital: { stroke: 'var(--neon-amber)', fill: 'rgba(255, 184, 0, 0.1)', shadow: 'rgba(255, 184, 0, 0.4)' },
    temporal: { stroke: 'var(--neon-green)', fill: 'rgba(0, 255, 102, 0.1)', shadow: 'rgba(0, 255, 102, 0.4)' },
    cerebellum: { stroke: 'var(--neon-magenta)', fill: 'rgba(255, 0, 85, 0.1)', shadow: 'rgba(255, 0, 85, 0.4)' },
  };

  const getLobeStyle = (id: string) => {
    const active = id === selectedLobeId;
    const isOverload = lobes[id].status === 'OVERLOADED';
    const baseColors = lobeColors[id];

    if (isOverload) {
      return {
        stroke: 'var(--neon-magenta)',
        fill: 'rgba(255, 0, 85, 0.25)',
        filter: 'drop-shadow(0 0 8px rgba(255, 0, 85, 0.8))',
        animation: 'cyber-pulse 0.5s infinite ease-in-out',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
      };
    }

    return {
      stroke: active ? baseColors.stroke : 'rgba(148, 163, 184, 0.4)',
      fill: active ? baseColors.fill : 'rgba(22, 26, 34, 0.2)',
      filter: active ? `drop-shadow(0 0 6px ${baseColors.shadow})` : 'none',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
    };
  };

  return (
    <div className="glass-panel" style={{
      padding: '20px',
      borderRadius: '8px',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      gap: '15px',
      position: 'relative',
      overflow: 'hidden'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '1px solid var(--border-color)',
        paddingBottom: '8px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Cpu size={16} className="text-glow-cyan" style={{ color: 'var(--neon-cyan)' }} />
          <h3 className="font-mono" style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Cortex Mapping System
          </h3>
        </div>
        <span className="font-mono" style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
          MODE: LOBE_DENSITY_SCAN
        </span>
      </div>

      <div style={{
        display: 'flex',
        flex: 1,
        gap: '20px',
        flexDirection: window.innerWidth < 1000 ? 'column' : 'row',
      }}>
        {/* Brain SVG Visualizer */}
        <div style={{
          flex: 1.2,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          position: 'relative',
          backgroundColor: 'rgba(0, 0, 0, 0.2)',
          borderRadius: '6px',
          border: '1px solid var(--border-color-muted)',
          padding: '10px'
        }}>
          {/* Futuristic Grid Overlay */}
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundImage: 'radial-gradient(var(--border-color-muted) 1px, transparent 0)',
            backgroundSize: '16px 16px',
            opacity: 0.5,
            pointerEvents: 'none'
          }} />

          <svg viewBox="100 40 260 230" style={{ width: '100%', maxHeight: '250px', zIndex: 1 }}>
            <defs>
              <linearGradient id="stemGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#161a22" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#00f0ff" stopOpacity="0.1" />
              </linearGradient>
            </defs>

            {/* Grid Coordinates (Aesthetic lines) */}
            <line x1="100" y1="150" x2="360" y2="150" stroke="rgba(255, 255, 255, 0.05)" strokeDasharray="3,3" />
            <line x1="230" y1="40" x2="230" y2="270" stroke="rgba(255, 255, 255, 0.05)" strokeDasharray="3,3" />

            {/* Brain Stem */}
            <path
              d="M 210,195 L 210,260 L 225,260 L 225,195 Z"
              fill="url(#stemGrad)"
              stroke="rgba(148, 163, 184, 0.3)"
              strokeWidth="1"
            />

            {/* Frontal Lobe */}
            <path
              d="M 120,110 C 120,70 160,50 220,50 C 235,50 250,55 260,65 C 240,90 220,120 180,125 C 160,127 140,140 130,155 C 122,140 120,125 120,110 Z"
              style={getLobeStyle('frontal')}
              onClick={() => setSelectedLobeId('frontal')}
              strokeWidth={selectedLobeId === 'frontal' ? 2 : 1}
            />

            {/* Parietal Lobe */}
            <path
              d="M 260,65 C 285,75 315,100 325,130 C 300,150 270,145 250,135 C 245,115 250,90 260,65 Z"
              style={getLobeStyle('parietal')}
              onClick={() => setSelectedLobeId('parietal')}
              strokeWidth={selectedLobeId === 'parietal' ? 2 : 1}
            />

            {/* Occipital Lobe */}
            <path
              d="M 325,130 C 335,145 340,170 330,190 C 310,200 290,190 280,175 C 275,160 295,145 325,130 Z"
              style={getLobeStyle('occipital')}
              onClick={() => setSelectedLobeId('occipital')}
              strokeWidth={selectedLobeId === 'occipital' ? 2 : 1}
            />

            {/* Temporal Lobe */}
            <path
              d="M 180,125 C 220,120 250,115 250,135 C 270,145 280,175 280,175 C 265,190 240,195 210,195 C 170,195 155,175 150,165 C 160,150 170,130 180,125 Z"
              style={getLobeStyle('temporal')}
              onClick={() => setSelectedLobeId('temporal')}
              strokeWidth={selectedLobeId === 'temporal' ? 2 : 1}
            />

            {/* Cerebellum */}
            <path
              d="M 280,175 C 290,190 310,200 300,225 C 280,230 260,225 255,205 C 255,195 265,185 280,175 Z"
              style={getLobeStyle('cerebellum')}
              onClick={() => setSelectedLobeId('cerebellum')}
              strokeWidth={selectedLobeId === 'cerebellum' ? 2 : 1}
            />
          </svg>
        </div>

        {/* Lobe Controls & Information */}
        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '5px'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <h4 className="font-mono" style={{
                color: lobeColors[selectedLobeId].stroke,
                fontSize: '15px',
                fontWeight: 'bold',
                textTransform: 'uppercase',
                textShadow: `0 0 5px ${lobeColors[selectedLobeId].shadow}`
              }}>
                {selectedLobe.name}
              </h4>
              <span className="font-mono" style={{
                fontSize: '10px',
                padding: '2px 6px',
                borderRadius: '3px',
                border: '1px solid currentColor',
                color: selectedLobe.status === 'OVERLOADED' ? 'var(--neon-magenta)' :
                       selectedLobe.status === 'HYPERACTIVE' ? 'var(--neon-amber)' : 'var(--neon-green)',
                textShadow: 'none'
              }}>
                {selectedLobe.status}
              </span>
            </div>

            <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '15px', lineHeight: '1.4' }}>
              {selectedLobeId === 'frontal' && 'Manages focus, motor control, cognitive modeling, logic processing, and long-term behavioral planning structures.'}
              {selectedLobeId === 'parietal' && 'Decodes sensory feedback links, integrates spatial cortex data, coordinates tactile interface receptors.'}
              {selectedLobeId === 'occipital' && 'Simulates visual optics cortex routing, thermal/sonar vector synthesis, and target rendering processing.'}
              {selectedLobeId === 'temporal' && 'Processes auditory signal channels, language data feeds, lucid recall memory matrices, and time compression.'}
              {selectedLobeId === 'cerebellum' && 'Sustains cybernetic motor synchronization, balancing systems, and micro-latency motor feedback networks.'}
            </p>

            {/* Slider for Activity */}
            <div style={{ marginBottom: '15px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }} className="font-mono">
                <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Neural Fire Rate:</span>
                <span style={{ fontSize: '11px', color: lobeColors[selectedLobeId].stroke }}>{selectedLobe.activity}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                value={selectedLobe.activity}
                disabled={selectedLobe.status === 'OVERLOADED'}
                onChange={(e) => adjustLobeActivity(selectedLobeId, parseInt(e.target.value))}
                style={{
                  width: '100%',
                  accentColor: lobeColors[selectedLobeId].stroke,
                  height: '4px',
                  backgroundColor: 'var(--bg-element)',
                  border: 'none',
                  borderRadius: '2px',
                  cursor: selectedLobe.status === 'OVERLOADED' ? 'not-allowed' : 'pointer'
                }}
              />
            </div>

            {/* Simulated Lobe Neurochemistry telemetry */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '15px' }}>
              <div style={{ padding: '6px', backgroundColor: 'var(--bg-element)', borderRadius: '4px', border: '1px solid var(--border-color-muted)' }}>
                <span className="font-mono" style={{ fontSize: '9px', color: 'var(--text-muted)' }}>SYNAPTIC RE-UPTAKE</span>
                <div className="font-mono" style={{ fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                  <Activity size={10} style={{ color: 'var(--neon-cyan)' }} />
                  <span>{selectedLobeId === 'frontal' ? '98.2%' : selectedLobeId === 'temporal' ? '92.4%' : '95.6%'}</span>
                </div>
              </div>
              <div style={{ padding: '6px', backgroundColor: 'var(--bg-element)', borderRadius: '4px', border: '1px solid var(--border-color-muted)' }}>
                <span className="font-mono" style={{ fontSize: '9px', color: 'var(--text-muted)' }}>DOPAMINERGIC RATIO</span>
                <div className="font-mono" style={{ fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                  <Zap size={10} style={{ color: 'var(--neon-amber)' }} />
                  <span>{selectedLobe.dopamine}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Overdrive Action Button */}
          <button
            onClick={() => triggerOverdrive(selectedLobeId)}
            className={`btn-cyber ${selectedLobe.status === 'OVERLOADED' ? 'btn-cyber-danger' : ''}`}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              fontSize: '11px',
              padding: '10px',
              fontWeight: 'bold',
              textTransform: 'uppercase',
              letterSpacing: '1.5px',
            }}
          >
            <ShieldAlert size={14} style={{ animation: selectedLobe.status === 'OVERLOADED' ? 'cyber-pulse 1s infinite' : 'none' }} />
            {selectedLobe.status === 'OVERLOADED' ? 'Abort Overload' : 'Force Overdrive'}
          </button>
        </div>
      </div>
    </div>
  );
};
