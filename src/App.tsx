import React, { useState, useEffect } from 'react';
import { NeuroProvider, useNeuro } from './context/NeuroContext';
import { NeuroCalibrator } from './components/NeuroCalibrator';
import { BioTelemetry } from './components/BioTelemetry';
import { OpticHUD } from './components/OpticHUD';
import { CommandLine } from './components/CommandLine';
import { CortexMap } from './components/CortexMap';
import { CognitiveSandbox } from './components/CognitiveSandbox';
import { Volume2, VolumeX, Monitor, Cpu } from 'lucide-react';
import './styles/index.css';

const MainLayout: React.FC = () => {
  const { 
    soundEnabled, 
    setSoundEnabled, 
    crtEnabled, 
    setCrtEnabled, 
    syncRate, 
    latency, 
    systemStatus, 
    playSynthSound 
  } = useNeuro();

  const [time, setTime] = useState(new Date().toISOString());

  // Keep system time running
  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toISOString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Keyboard listener for shortcuts (Aesthetic features)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Toggle sound shortcut Ctrl+M
      if (e.ctrlKey && e.key.toLowerCase() === 'm') {
        e.preventDefault();
        setSoundEnabled(!soundEnabled);
      }
      // Toggle CRT filter Ctrl+K
      if (e.ctrlKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCrtEnabled(!crtEnabled);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [soundEnabled, crtEnabled]);

  const handleSoundToggle = () => {
    setSoundEnabled(!soundEnabled);
    // Beep immediately if enabled
    if (!soundEnabled) {
      setTimeout(() => playSynthSound('success'), 100);
    }
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      width: '100vw',
      backgroundColor: 'var(--bg-main)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* CRT Scanline Filter Screen Overlay */}
      {crtEnabled && <div className="crt-overlay crt-flicker" />}

      {/* Futuristic Background Matrix Grid */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), radial-gradient(rgba(0, 240, 255, 0.02) 1px, transparent 0)',
        backgroundSize: '100% 4px, 32px 32px',
        opacity: 0.8,
        zIndex: 0,
        pointerEvents: 'none'
      }} />

      {/* Glowing background auroras */}
      <div style={{
        position: 'absolute',
        top: '-10%',
        left: '25%',
        width: '500px',
        height: '500px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(0, 240, 255, 0.03) 0%, rgba(0,0,0,0) 70%)',
        zIndex: 0,
        pointerEvents: 'none'
      }} />
      <div style={{
        position: 'absolute',
        bottom: '-10%',
        right: '15%',
        width: '600px',
        height: '600px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(189, 0, 255, 0.02) 0%, rgba(0,0,0,0) 70%)',
        zIndex: 0,
        pointerEvents: 'none'
      }} />

      {/* Top Application Dashboard Header */}
      <header style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '10px 20px',
        backgroundColor: 'var(--bg-panel-solid)',
        borderBottom: '1px solid var(--border-color)',
        boxShadow: '0 2px 15px rgba(0, 0, 0, 0.6)',
        zIndex: 5,
        userSelect: 'none'
      }}>
        {/* Logo and system status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div style={{
            fontFamily: 'Share Tech Mono',
            fontSize: '19px',
            fontWeight: 'bold',
            color: 'var(--neon-cyan)',
            letterSpacing: '2.5px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            textShadow: '0 0 8px rgba(0, 240, 255, 0.3)'
          }}>
            <Cpu size={18} style={{ color: 'var(--neon-cyan)' }} />
            <span>NEUROVISION X</span>
            <span style={{
              fontSize: '9px',
              color: 'var(--neon-purple)',
              border: '1px solid var(--neon-purple)',
              padding: '1px 5px',
              borderRadius: '3px',
              letterSpacing: '0px',
              fontWeight: 'normal',
              textShadow: 'none'
            }}>NVX-OS v4.12</span>
          </div>
          <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>|</span>
          
          <div className="font-mono" style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              backgroundColor: systemStatus === 'OVERLOAD' ? 'var(--neon-magenta)' : 'var(--neon-green)',
              boxShadow: `0 0 6px ${systemStatus === 'OVERLOAD' ? 'var(--neon-magenta)' : 'var(--neon-green)'}`,
              animation: systemStatus === 'OVERLOAD' ? 'flicker 0.2s infinite' : 'cyber-pulse 2s infinite'
            }} />
            SYSTEM_INTEGRITY: {' '}
            <span style={{
              color: systemStatus === 'OVERLOAD' ? 'var(--neon-magenta)' :
                     systemStatus === 'SYNCHRONIZED' ? 'var(--neon-green)' : 'var(--neon-cyan)'
            }}>
              {systemStatus === 'OVERLOAD' ? 'OVERLOAD_DIVERGENT' :
               systemStatus === 'SYNCHRONIZED' ? 'CALIBRATION_LOCKED' : 'CALIBRATING'}
            </span>
          </div>
        </div>

        {/* Header center controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          
          {/* CRT Screen Toggle */}
          <button
            onClick={() => setCrtEnabled(!crtEnabled)}
            className="font-mono"
            style={{
              background: 'transparent',
              border: `1px solid ${crtEnabled ? 'var(--neon-cyan)' : 'var(--text-muted)'}`,
              color: crtEnabled ? 'var(--neon-cyan)' : 'var(--text-muted)',
              fontSize: '10px',
              padding: '4px 10px',
              borderRadius: '4px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.2s ease',
              backgroundColor: crtEnabled ? 'rgba(0, 240, 255, 0.05)' : 'transparent'
            }}
          >
            <Monitor size={12} />
            <span>CRT SCAN: {crtEnabled ? 'ON' : 'OFF'}</span>
          </button>

          {/* Synth Audio Toggle */}
          <button
            onClick={handleSoundToggle}
            className="font-mono"
            style={{
              background: 'transparent',
              border: `1px solid ${soundEnabled ? 'var(--neon-green)' : 'var(--neon-magenta)'}`,
              color: soundEnabled ? 'var(--neon-green)' : 'var(--neon-magenta)',
              fontSize: '10px',
              padding: '4px 10px',
              borderRadius: '4px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.2s ease',
              backgroundColor: soundEnabled ? 'rgba(0, 255, 102, 0.05)' : 'rgba(255, 0, 85, 0.05)'
            }}
          >
            {soundEnabled ? <Volume2 size={12} /> : <VolumeX size={12} />}
            <span>CYBER_AUDIO: {soundEnabled ? 'ON' : 'MUTED'}</span>
          </button>
        </div>

        {/* Global metadata status badges */}
        <div className="font-mono" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '20px',
          fontSize: '11px',
          color: 'var(--text-secondary)'
        }}>
          <div>
            <span style={{ color: 'var(--text-muted)' }}>LATENCY:</span>{' '}
            <span style={{ color: latency > 5 ? 'var(--neon-magenta)' : 'var(--neon-purple)' }}>
              {latency} ms
            </span>
          </div>
          <div>
            <span style={{ color: 'var(--text-muted)' }}>SYNC_RATE:</span>{' '}
            <span style={{ 
              color: syncRate > 90 ? 'var(--neon-green)' : 'var(--neon-cyan)',
              textShadow: syncRate > 90 ? '0 0 5px var(--neon-green)' : 'none'
            }}>
              {syncRate}%
            </span>
          </div>
          <div>
            <span style={{ color: 'var(--text-muted)' }}>SYS_EPOCH:</span>{' '}
            <span style={{ color: 'var(--neon-cyan)' }}>{time.substring(11, 19)}</span>
          </div>
        </div>
      </header>

      {/* Main Grid Workspace Area */}
      <div style={{
        flex: 1,
        display: 'grid',
        gridTemplateColumns: '320px 1.4fr 1.2fr',
        gap: '15px',
        padding: '15px',
        overflow: 'hidden',
        zIndex: 1
      }}>
        {/* Left Column: Calibrators & Telemetry */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '15px',
          overflow: 'hidden'
        }}>
          <div style={{ flex: 1.2 }}>
            <NeuroCalibrator />
          </div>
          <div style={{ flex: 0.8 }}>
            <BioTelemetry />
          </div>
        </div>

        {/* Center Column: Viewport & Terminal CLI */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '15px',
          overflow: 'hidden'
        }}>
          <div style={{ flex: 1.2 }}>
            <OpticHUD />
          </div>
          <div style={{ flex: 0.8 }}>
            <CommandLine />
          </div>
        </div>

        {/* Right Column: Brain Lobe Scan & Recall Minigames */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '15px',
          overflow: 'hidden'
        }}>
          <div style={{ flex: 1.1 }}>
            <CortexMap />
          </div>
          <div style={{ flex: 0.9 }}>
            <CognitiveSandbox />
          </div>
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <NeuroProvider>
      <MainLayout />
    </NeuroProvider>
  );
};

export default App;
