import React, { useState, useEffect, useRef } from 'react';
import { useNeuro } from '../context/NeuroContext';
import { Target, Layers, LayoutGrid } from 'lucide-react';

export const CognitiveSandbox: React.FC = () => {
  const { syncGame, addLog, playSynthSound, updateCalibrator, syncRate, setSyncRate } = useNeuro();
  const [activeTab, setActiveTab] = useState<'wave' | 'matrix'>('wave');

  // Wave Align local state/refs
  const waveCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Matrix Recall local state
  const gridNodes = Array(9).fill(0);
  const [sequence, setSequence] = useState<number[]>([]);
  const [userSeq, setUserSeq] = useState<number[]>([]);
  const [matrixState, setMatrixState] = useState<'idle' | 'playing' | 'input' | 'success' | 'error'>('idle');
  const [activeNodeIdx, setActiveNodeIdx] = useState<number | null>(null);

  const seqTimeoutRefs = useRef<number[]>([]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      seqTimeoutRefs.current.forEach(t => clearTimeout(t));
    };
  }, []);

  // Wave alignment canvas drawer
  useEffect(() => {
    if (activeTab !== 'wave') return;
    const canvas = waveCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 460;
    canvas.height = 140;

    let animationId: number;
    let offset = 0;

    const renderAlign = () => {
      offset += 0.08;

      ctx.fillStyle = '#060709';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw middle baseline
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, canvas.height / 2);
      ctx.lineTo(canvas.width, canvas.height / 2);
      ctx.stroke();

      // 1. Draw Target Wave (Neon Purple / Reddish Magenta)
      ctx.strokeStyle = 'rgba(189, 0, 255, 0.6)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      const targetF = syncGame.targetFreq * 0.002;
      const targetA = (syncGame.targetAmp / 100) * (canvas.height * 0.4);
      for (let x = 0; x < canvas.width; x++) {
        const y = canvas.height / 2 + Math.sin(x * targetF - offset * 1.5) * targetA;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // 2. Draw User Wave (Neon Cyan)
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.8)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      const userF = syncGame.userFreq * 0.002;
      const userA = (syncGame.userAmp / 100) * (canvas.height * 0.4);
      for (let x = 0; x < canvas.width; x++) {
        const y = canvas.height / 2 + Math.sin(x * userF - offset * 1.5) * userA;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Check alignment index (closer overlap = brighter cyan shadow)
      const freqDiff = Math.abs(syncGame.userFreq - syncGame.targetFreq);
      const ampDiff = Math.abs(syncGame.userAmp - syncGame.targetAmp);
      
      if (freqDiff <= 2 && ampDiff <= 3) {
        ctx.shadowColor = 'rgba(0, 240, 255, 0.8)';
        ctx.shadowBlur = 10;
        // Text overlay indicating alignment lock
        ctx.fillStyle = 'var(--neon-green)';
        ctx.font = '10px Share Tech Mono';
        ctx.fillText('ALIGNMENT LOCK ACHIEVED', canvas.width / 2 - 60, 25);
      }

      animationId = requestAnimationFrame(renderAlign);
    };

    renderAlign();

    return () => cancelAnimationFrame(animationId);
  }, [activeTab, syncGame]);

  // Matrix Recall Logic
  const startMatrixGame = () => {
    // Clear old timers
    seqTimeoutRefs.current.forEach(t => clearTimeout(t));
    seqTimeoutRefs.current = [];

    // Generate random sequence of size 4
    const newSeq = Array.from({ length: 4 }, () => Math.floor(Math.random() * 9));
    setSequence(newSeq);
    setUserSeq([]);
    setMatrixState('playing');
    addLog('Matrix Decrypter initiated. Reading coordinate hashes...', 'info');
    playSynthSound('beep');

    // Playback sequence
    playSequence(newSeq);
  };

  const playSequence = (seq: number[]) => {
    let delay = 600;
    
    seq.forEach((nodeIdx, step) => {
      // Flash node ON
      const t1 = window.setTimeout(() => {
        setActiveNodeIdx(nodeIdx);
        playSynthSound('click');
        
        // Flash node OFF
        const t2 = window.setTimeout(() => {
          setActiveNodeIdx(null);
        }, 350);
        
        seqTimeoutRefs.current.push(t2);
      }, delay * (step + 1));

      seqTimeoutRefs.current.push(t1);
    });

    // Enable User input
    const t3 = window.setTimeout(() => {
      setMatrixState('input');
      addLog('Enter coordinate pattern now.', 'warn');
    }, delay * (seq.length + 1.2));

    seqTimeoutRefs.current.push(t3);
  };

  const handleNodeClick = (idx: number) => {
    if (matrixState !== 'input') return;

    playSynthSound('click');
    const nextUserSeq = [...userSeq, idx];
    setUserSeq(nextUserSeq);

    // Flash node temporarily on click
    setActiveNodeIdx(idx);
    setTimeout(() => {
      setActiveNodeIdx(null);
    }, 150);

    // Validate input step
    const currentStep = nextUserSeq.length - 1;
    if (idx !== sequence[currentStep]) {
      // Failed!
      setMatrixState('error');
      playSynthSound('warning');
      addLog('COGNITIVE MISMATCH DETECTED. Core link drifted!', 'error');
      
      // Temporarily decrease memory calibrator stability
      updateCalibrator('memory', 25);
      setSyncRate(Math.max(10, syncRate - 10));

      setTimeout(() => {
        setMatrixState('idle');
      }, 1500);
      return;
    }

    // Check if entire sequence was correctly answered
    if (nextUserSeq.length === sequence.length) {
      setMatrixState('success');
      playSynthSound('success');
      addLog('SYNAPSE PATH CALIBRATED. Memory routing optimized.', 'success');
      
      // Boost memory calibrator stability
      updateCalibrator('memory', 85);
      setSyncRate(Math.min(100, syncRate + 8.5));

      setTimeout(() => {
        setMatrixState('idle');
      }, 1500);
    }
  };

  return (
    <div className="glass-panel" style={{
      padding: '20px',
      borderRadius: '8px',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      gap: '15px'
    }}>
      {/* Header tabs */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '1px solid var(--border-color)',
        paddingBottom: '8px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Layers size={16} className="text-glow-cyan" style={{ color: 'var(--neon-cyan)' }} />
          <h3 className="font-mono" style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Cognitive Exercises
          </h3>
        </div>

        <div style={{ display: 'flex', gap: '4px' }}>
          <button
            onClick={() => setActiveTab('wave')}
            className="font-mono"
            style={{
              fontSize: '9px',
              padding: '3px 8px',
              background: activeTab === 'wave' ? 'rgba(0, 240, 255, 0.15)' : 'var(--bg-element)',
              color: activeTab === 'wave' ? 'var(--neon-cyan)' : 'var(--text-secondary)',
              border: `1px solid ${activeTab === 'wave' ? 'var(--neon-cyan)' : 'var(--border-color-muted)'}`,
              cursor: 'pointer',
              borderRadius: '3px',
              textTransform: 'uppercase',
              transition: 'all 0.2s ease',
            }}
          >
            Impulse Align
          </button>
          <button
            onClick={() => setActiveTab('matrix')}
            className="font-mono"
            style={{
              fontSize: '9px',
              padding: '3px 8px',
              background: activeTab === 'matrix' ? 'rgba(0, 240, 255, 0.15)' : 'var(--bg-element)',
              color: activeTab === 'matrix' ? 'var(--neon-cyan)' : 'var(--text-secondary)',
              border: `1px solid ${activeTab === 'matrix' ? 'var(--neon-cyan)' : 'var(--border-color-muted)'}`,
              cursor: 'pointer',
              borderRadius: '3px',
              textTransform: 'uppercase',
              transition: 'all 0.2s ease',
            }}
          >
            Recall Matrix
          </button>
        </div>
      </div>

      {/* Main tab area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        
        {/* WAVE SYNCHRONIZER GAME */}
        {activeTab === 'wave' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
            <p style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
              Adjust the user wave <span style={{ color: 'var(--neon-cyan)' }}>(cyan)</span> frequency and amplitude sliders to lock alignment with the target pulse carrier wave <span style={{ color: 'var(--neon-purple)' }}>(purple)</span>.
            </p>

            <div style={{
              flex: 1,
              borderRadius: '6px',
              overflow: 'hidden',
              border: '1px solid var(--border-color-muted)',
              backgroundColor: '#030508',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              position: 'relative'
            }}>
              <canvas ref={waveCanvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
              <div className="crt-overlay" style={{ opacity: 0.05, position: 'absolute' }} />
            </div>

            {/* Controllers layout */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginTop: '5px' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }} className="font-mono">
                  <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>IMPULSE FREQUENCY</span>
                  <span style={{ fontSize: '10px', color: 'var(--neon-cyan)' }}>{syncGame.userFreq} Hz</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="80"
                  value={syncGame.userFreq}
                  onChange={(e) => syncGame.setUserFreq(parseInt(e.target.value))}
                  style={{
                    width: '100%',
                    accentColor: 'var(--neon-cyan)',
                    height: '4px',
                    backgroundColor: 'var(--bg-element)',
                    borderRadius: '2px',
                    cursor: 'pointer'
                  }}
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }} className="font-mono">
                  <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>IMPULSE AMPLITUDE</span>
                  <span style={{ fontSize: '10px', color: 'var(--neon-cyan)' }}>{syncGame.userAmp} %</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="90"
                  value={syncGame.userAmp}
                  onChange={(e) => syncGame.setUserAmp(parseInt(e.target.value))}
                  style={{
                    width: '100%',
                    accentColor: 'var(--neon-cyan)',
                    height: '4px',
                    backgroundColor: 'var(--bg-element)',
                    borderRadius: '2px',
                    cursor: 'pointer'
                  }}
                />
              </div>
            </div>

            <button
              onClick={syncGame.checkMatch}
              className="btn-cyber"
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                fontSize: '11px',
                padding: '8px',
                fontWeight: 'bold'
              }}
            >
              <Target size={14} />
              ENGAGE RESONANCE ALIGNMENT
            </button>
          </div>
        )}

        {/* NEURAL RECALL MATRIX GAME */}
        {activeTab === 'matrix' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1, alignItems: 'center' }}>
            <p style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: '1.4', width: '100%' }}>
              Test your synaptic recall. Click 'START MATRIX SCAN' to trigger a pattern sequence. Memorize the glowing nodes and replicate them in order.
            </p>

            <div style={{
              display: 'flex',
              gap: '20px',
              width: '100%',
              flex: 1,
              flexDirection: window.innerWidth < 800 ? 'column' : 'row',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              
              {/* Matrix Board */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '8px',
                width: '170px',
                height: '170px',
                backgroundColor: 'rgba(0, 0, 0, 0.3)',
                padding: '10px',
                border: '1px solid var(--border-color-muted)',
                borderRadius: '6px'
              }}>
                {gridNodes.map((_, idx) => {
                  const isGlowing = activeNodeIdx === idx;
                  const isSuccess = matrixState === 'success';
                  const isError = matrixState === 'error';

                  let bg = 'var(--bg-element)';
                  let stroke = 'rgba(255, 255, 255, 0.05)';
                  let glow = 'none';

                  if (isGlowing) {
                    bg = 'rgba(0, 240, 255, 0.3)';
                    stroke = 'var(--neon-cyan)';
                    glow = '0 0 10px rgba(0, 240, 255, 0.6)';
                  } else if (isSuccess) {
                    bg = 'rgba(0, 255, 102, 0.2)';
                    stroke = 'var(--neon-green)';
                  } else if (isError) {
                    bg = 'rgba(255, 0, 85, 0.2)';
                    stroke = 'var(--neon-magenta)';
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => handleNodeClick(idx)}
                      disabled={matrixState !== 'input'}
                      style={{
                        backgroundColor: bg,
                        border: `1px solid ${stroke}`,
                        borderRadius: '4px',
                        cursor: matrixState === 'input' ? 'pointer' : 'default',
                        boxShadow: glow,
                        transition: 'all 0.15s ease',
                        position: 'relative'
                      }}
                    >
                      {/* Grid index coordinate details inside the corner */}
                      <span className="font-mono" style={{
                        position: 'absolute',
                        top: '2px',
                        left: '4px',
                        fontSize: '7px',
                        color: 'rgba(255, 255, 255, 0.15)'
                      }}>
                        {Math.floor(idx / 3)},{idx % 3}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Status info & start button */}
              <div style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                gap: '12px',
                width: '100%'
              }}>
                <div style={{
                  backgroundColor: 'var(--bg-element)',
                  border: '1px solid var(--border-color-muted)',
                  borderRadius: '6px',
                  padding: '12px',
                  fontSize: '11px'
                }} className="font-mono">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ color: 'var(--text-muted)' }}>DECRYPTER_STATE:</span>
                    <span style={{
                      color: matrixState === 'playing' ? 'var(--neon-purple)' :
                             matrixState === 'input' ? 'var(--neon-cyan)' :
                             matrixState === 'success' ? 'var(--neon-green)' :
                             matrixState === 'error' ? 'var(--neon-magenta)' : 'var(--text-secondary)'
                    }}>
                      {matrixState.toUpperCase()}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>SEQUENCE_LENGTH:</span>
                    <span>4 COORDINATES</span>
                  </div>
                </div>

                <button
                  onClick={startMatrixGame}
                  disabled={matrixState === 'playing' || matrixState === 'input'}
                  className="btn-cyber"
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    fontSize: '11px',
                    padding: '10px',
                    fontWeight: 'bold',
                    opacity: matrixState === 'playing' || matrixState === 'input' ? 0.5 : 1,
                    cursor: matrixState === 'playing' || matrixState === 'input' ? 'not-allowed' : 'pointer'
                  }}
                >
                  <LayoutGrid size={14} />
                  START MATRIX SCAN
                </button>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
};
