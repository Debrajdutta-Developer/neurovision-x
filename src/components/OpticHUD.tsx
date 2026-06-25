import React, { useRef, useEffect } from 'react';
import { useNeuro } from '../context/NeuroContext';
import { Eye } from 'lucide-react';

export const OpticHUD: React.FC = () => {
  const { activeFilter, setActiveFilter, lobes, syncRate, heartRate } = useNeuro();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Keep a ref for animation frame so we can cancel on unmount
  const animationRef = useRef<number | null>(null);

  // Track coordinates for animations
  const angleRef = useRef(0);
  const targetsRef = useRef<{ x: number; y: number; tx: number; ty: number; label: string; threat: number; type: string }[]>([]);

  // Initialize targets once
  useEffect(() => {
    targetsRef.current = [
      { x: 100, y: 120, tx: 100, ty: 120, label: 'MEM-CORE #01', threat: 12, type: 'node' },
      { x: 300, y: 180, tx: 300, ty: 180, label: 'COGN-ENTROPY #09', threat: 85, type: 'hostile' },
      { x: 420, y: 110, tx: 420, ty: 110, label: 'IMPLANT-FEED-LINK', threat: 2, type: 'ally' },
      { x: 220, y: 80, tx: 220, ty: 80, label: 'SYN-ROUTER #2', threat: 45, type: 'node' },
    ];
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Resize handler or fix dimensions
    canvas.width = 540;
    canvas.height = 300;

    const render = () => {
      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Increase angle for sweep animations
      angleRef.current = (angleRef.current + 0.015) % (Math.PI * 2);

      // Fluctuating lines and noise helper
      const noise = () => (Math.random() - 0.5) * 2;

      // Draw Grid Background
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.03)';
      ctx.lineWidth = 1;
      const gridSize = 25;
      for (let x = 0; x < canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // Draw depending on active filter
      if (activeFilter === 'cortex') {
        renderCortexOverlay(ctx, canvas);
      } else if (activeFilter === 'thermal') {
        renderThermalOverlay(ctx, canvas, noise);
      } else if (activeFilter === 'sonar') {
        renderSonarOverlay(ctx, canvas);
      } else if (activeFilter === 'threat') {
        renderThreatOverlay(ctx, canvas);
      }

      // Draw Common HUD Overlays (Crosshairs, Statuses)
      renderCommonHUD(ctx, canvas);

      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [activeFilter, lobes, syncRate, heartRate]);

  // CORTEX SCREEN DESIGN
  const renderCortexOverlay = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
    // Background blue overlay
    ctx.fillStyle = 'rgba(6, 15, 30, 0.4)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw neural node network in background
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.15)';
    ctx.lineWidth = 0.8;
    ctx.fillStyle = 'rgba(0, 240, 255, 0.6)';

    const points = [
      { x: 100, y: 150 + Math.sin(angleRef.current * 2) * 20 },
      { x: 200, y: 100 + Math.cos(angleRef.current) * 15 },
      { x: 220, y: 200 + Math.sin(angleRef.current * 1.5) * 25 },
      { x: 320, y: 120 + Math.cos(angleRef.current * 2.2) * 18 },
      { x: 400, y: 180 + Math.sin(angleRef.current * 0.9) * 30 },
      { x: 450, y: 90 + Math.cos(angleRef.current * 1.7) * 20 },
    ];

    // Connect nodes
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.stroke();

    // Draw node dots
    points.forEach((pt, i) => {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 3 + Math.sin(angleRef.current * 5 + i) * 1.5, 0, Math.PI * 2);
      ctx.fill();

      // Add a signal spike pulsing outwards from nodes
      if (Math.random() > 0.97) {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 20, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.4)';
        ctx.stroke();
      }
    });

    // Draw rotating complex code circles
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(angleRef.current * 0.3);
    ctx.strokeStyle = 'rgba(189, 0, 255, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, 80, 0, Math.PI * 1.5);
    ctx.stroke();
    
    ctx.rotate(-angleRef.current * 0.6);
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.3)';
    ctx.beginPath();
    ctx.arc(0, 0, 90, 0, Math.PI * 1.2);
    ctx.stroke();

    ctx.restore();

    // Render flying code text streams
    ctx.fillStyle = 'rgba(0, 240, 255, 0.35)';
    ctx.font = '9px Share Tech Mono';
    ctx.fillText(`SYS_SYNCHRONY: ${syncRate}%`, 25, 45);
    ctx.fillText(`CEREBRUM_HEARTRATE: ${heartRate} BPM`, 25, 60);
    ctx.fillText('NODE_ACTIVE_STATE: STABLE_LINK_OK', 25, 75);
    ctx.fillText('ENCRYPT: SYNALIGN_V4', 25, 90);
    
    // Hex addresses
    ctx.fillText('0x4A7789BC: [OK]', canvas.width - 120, 45);
    ctx.fillText('0x8C1109EF: [OK]', canvas.width - 120, 60);
    ctx.fillText('0x9DFD012B: [OK]', canvas.width - 120, 75);
    ctx.fillText('0x32AE9F1D: [CAL]', canvas.width - 120, 90);
  };

  // THERMAL SCREEN DESIGN
  const renderThermalOverlay = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, noise: () => number) => {
    // Thermal background (Deep blue/violet)
    ctx.fillStyle = 'rgba(10, 15, 60, 0.8)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Render gradient circles mimicking heat spots (heads or hearts)
    targetsRef.current.forEach((t) => {
      // Slow drift
      t.x += (Math.random() - 0.5) * 1.2;
      t.y += (Math.random() - 0.5) * 0.8;
      
      // Clamp inside screen
      t.x = Math.max(50, Math.min(canvas.width - 50, t.x));
      t.y = Math.max(50, Math.min(canvas.height - 50, t.y));

      // Draw thermal heat signature
      const radGrad = ctx.createRadialGradient(t.x, t.y, 2, t.x, t.y, 45);
      radGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)'); // Core (white hot)
      radGrad.addColorStop(0.1, 'rgba(255, 50, 0, 0.9)'); // High heat (red)
      radGrad.addColorStop(0.4, 'rgba(255, 180, 0, 0.7)'); // Medium (yellow)
      radGrad.addColorStop(0.7, 'rgba(0, 180, 100, 0.4)'); // Cool (green)
      radGrad.addColorStop(1, 'rgba(0, 0, 255, 0)'); // Ambient

      ctx.fillStyle = radGrad;
      ctx.beginPath();
      ctx.arc(t.x, t.y, 45, 0, Math.PI * 2);
      ctx.fill();

      // Draw box outline around heat source
      ctx.strokeStyle = 'rgba(255, 0, 85, 0.4)';
      ctx.lineWidth = 1;
      ctx.strokeRect(t.x - 30, t.y - 30, 60, 60);

      // Info text
      ctx.fillStyle = 'var(--neon-magenta)';
      ctx.font = '8px Share Tech Mono';
      const fakeTemp = (36.8 + t.threat * 0.1 + noise() * 0.1).toFixed(1);
      ctx.fillText(`HEAT: ${fakeTemp}°C`, t.x - 28, t.y - 35);
      ctx.fillText(`DIST: ${(t.threat * 0.3 + 2).toFixed(1)}m`, t.x - 28, t.y - 45);
    });

    // Grain overlay
    ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
    for (let i = 0; i < 400; i++) {
      const rx = Math.random() * canvas.width;
      const ry = Math.random() * canvas.height;
      ctx.fillRect(rx, ry, 1, 1);
    }

    ctx.fillStyle = 'var(--neon-magenta)';
    ctx.font = '9px Share Tech Mono';
    ctx.fillText('INFRARED THERMAL SCANNER [ACTIVE]', 25, 45);
    ctx.fillText('THERMAL CALIBRATION: AUTO-ADJUST', 25, 60);
  };

  // SONAR SCREEN DESIGN
  const renderSonarOverlay = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
    // Sonar dark green background
    ctx.fillStyle = 'rgba(0, 20, 10, 0.85)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    // Draw concentric sonar range circles
    ctx.strokeStyle = 'rgba(0, 255, 102, 0.15)';
    ctx.lineWidth = 1;
    for (let r = 40; r < 200; r += 40) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Radar sweep line
    const sweepAngle = angleRef.current * 1.5;
    ctx.strokeStyle = 'rgba(0, 255, 102, 0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(sweepAngle) * 160, cy + Math.sin(sweepAngle) * 160);
    ctx.stroke();

    // Radar sweep glow arc
    ctx.fillStyle = 'rgba(0, 255, 102, 0.05)';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 160, sweepAngle - 0.2, sweepAngle);
    ctx.closePath();
    ctx.fill();

    // Render targets (blips) that blink when the sweep passes over them
    targetsRef.current.forEach((t) => {
      // Calculate angle of target relative to center
      const dx = t.x - cx;
      const dy = t.y - cy;
      const targetAngle = Math.atan2(dy, dx);
      
      // Calculate angle difference between sweep and target
      let diff = sweepAngle - targetAngle;
      // Normalize angle diff
      while (diff < -Math.PI) diff += Math.PI * 2;
      while (diff > Math.PI) diff -= Math.PI * 2;

      // Sweep hit threshold
      const isHit = diff > 0 && diff < 0.8;
      
      ctx.save();
      if (isHit) {
        // Bright blip
        ctx.fillStyle = 'rgba(0, 255, 102, 1)';
        ctx.shadowColor = 'rgba(0, 255, 102, 0.8)';
        ctx.shadowBlur = 8;
        
        ctx.beginPath();
        ctx.arc(t.x, t.y, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(0, 255, 102, 0.9)';
        ctx.font = '8px Share Tech Mono';
        ctx.fillText(`${t.label} [${t.threat > 50 ? 'WARNING' : 'OK'}]`, t.x + 8, t.y + 3);
      } else {
        // Fading blip
        ctx.fillStyle = 'rgba(0, 255, 102, 0.15)';
        ctx.beginPath();
        ctx.arc(t.x, t.y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    ctx.fillStyle = 'var(--neon-green)';
    ctx.font = '9px Share Tech Mono';
    ctx.fillText('SONAR SCANNER CORE: ONLINE', 25, 45);
    ctx.fillText(`SWEEP_VELOCITY: ${Math.round(250)} rad/s`, 25, 60);
  };

  // THREAT SCREEN DESIGN
  const renderThreatOverlay = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
    // Threat grid background (Dark slate/red overlay)
    ctx.fillStyle = 'rgba(20, 6, 12, 0.5)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    targetsRef.current.forEach((t) => {
      // Move target coordinates towards targets target position smoothly
      const speed = 0.02;
      t.x += (t.tx - t.x) * speed + (Math.random() - 0.5) * 0.8;
      t.y += (t.ty - t.y) * speed + (Math.random() - 0.5) * 0.8;

      // Randomly change target destination
      if (Math.random() > 0.985) {
        t.tx = 60 + Math.random() * (canvas.width - 120);
        t.ty = 60 + Math.random() * (canvas.height - 120);
      }

      const isHostile = t.threat > 50;
      const targetColor = isHostile ? 'var(--neon-magenta)' : 'var(--neon-cyan)';

      // Draw bounding box
      ctx.strokeStyle = targetColor;
      ctx.lineWidth = 1;
      
      const size = 30;
      ctx.strokeRect(t.x - size/2, t.y - size/2, size, size);

      // Corner accents for box
      ctx.fillStyle = targetColor;
      // Top Left
      ctx.fillRect(t.x - size/2 - 1, t.y - size/2 - 1, 6, 2);
      ctx.fillRect(t.x - size/2 - 1, t.y - size/2 - 1, 2, 6);
      // Top Right
      ctx.fillRect(t.x + size/2 - 5, t.y - size/2 - 1, 6, 2);
      ctx.fillRect(t.x + size/2 - 1, t.y - size/2 - 1, 2, 6);
      // Bottom Left
      ctx.fillRect(t.x - size/2 - 1, t.y + size/2 - 1, 6, 2);
      ctx.fillRect(t.x - size/2 - 1, t.y + size/2 - 5, 2, 6);
      // Bottom Right
      ctx.fillRect(t.x + size/2 - 5, t.y + size/2 - 1, 6, 2);
      ctx.fillRect(t.x + size/2 - 1, t.y + size/2 - 5, 2, 6);

      // Bounding lines connecting targets to crosshair center
      ctx.strokeStyle = `rgba(${isHostile ? '255, 0, 85' : '0, 240, 255'}, 0.15)`;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(t.x, t.y);
      ctx.stroke();

      // Text labels
      ctx.fillStyle = targetColor;
      ctx.font = '8px Share Tech Mono';
      ctx.fillText(t.label, t.x + size/2 + 6, t.y - 10);
      ctx.fillText(`THREAT: ${t.threat}%`, t.x + size/2 + 6, t.y);
      ctx.fillText(`LOCK: ${t.threat > 70 ? 'ENGAGED' : 'ACQUIRING'}`, t.x + size/2 + 6, t.y + 10);
    });

    ctx.fillStyle = 'var(--neon-magenta)';
    ctx.font = '9px Share Tech Mono';
    ctx.fillText('COGNITIVE CORES TARGET SCANNER', 25, 45);
    ctx.fillText(`HOSTILES DETECTED: ${targetsRef.current.filter(t => t.threat > 50).length}`, 25, 60);
  };

  // HUD STATIC LINES & CROSSHAIR
  const renderCommonHUD = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    // Outer framing corners
    ctx.strokeStyle = 'var(--neon-cyan)';
    ctx.lineWidth = 1.5;
    const offset = 15;
    
    // Top-Left Frame
    ctx.beginPath();
    ctx.moveTo(offset, offset + 15);
    ctx.lineTo(offset, offset);
    ctx.lineTo(offset + 15, offset);
    ctx.stroke();

    // Top-Right Frame
    ctx.beginPath();
    ctx.moveTo(canvas.width - offset, offset + 15);
    ctx.lineTo(canvas.width - offset, offset);
    ctx.lineTo(canvas.width - offset - 15, offset);
    ctx.stroke();

    // Bottom-Left Frame
    ctx.beginPath();
    ctx.moveTo(offset, canvas.height - offset - 15);
    ctx.lineTo(offset, canvas.height - offset);
    ctx.lineTo(offset + 15, canvas.height - offset);
    ctx.stroke();

    // Bottom-Right Frame
    ctx.beginPath();
    ctx.moveTo(canvas.width - offset, canvas.height - offset - 15);
    ctx.lineTo(canvas.width - offset, canvas.height - offset);
    ctx.lineTo(canvas.width - offset - 15, canvas.height - offset);
    ctx.stroke();

    // Main Center Reticle / Target Scope
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.4)';
    ctx.lineWidth = 1;
    
    // Outer dashed circle
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-angleRef.current * 0.5);
    ctx.beginPath();
    ctx.arc(0, 0, 35, 0, Math.PI * 2);
    ctx.setLineDash([4, 8]);
    ctx.stroke();
    ctx.restore();

    // Inner cross lines
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy);
    ctx.lineTo(cx - 4, cy);
    ctx.moveTo(cx + 4, cy);
    ctx.lineTo(cx + 10, cy);
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx, cy - 4);
    ctx.moveTo(cx, cy + 4);
    ctx.lineTo(cx, cy + 10);
    ctx.stroke();

    // Central target dot
    ctx.fillStyle = 'var(--neon-cyan)';
    ctx.beginPath();
    ctx.arc(cx, cy, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Top Header Readout
    ctx.fillStyle = 'rgba(0, 240, 255, 0.6)';
    ctx.font = '8px Share Tech Mono';
    ctx.fillText('REC: LINK_ONLINE', offset + 15, offset + 10);
    
    const timeStr = new Date().toISOString().substring(11, 23);
    ctx.fillText(`T_INDEX: [${timeStr}]`, canvas.width - offset - 120, offset + 10);

    // Audio frequency line at the bottom
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.25)';
    ctx.beginPath();
    ctx.moveTo(offset + 10, canvas.height - offset - 8);
    ctx.lineTo(canvas.width - offset - 10, canvas.height - offset - 8);
    ctx.stroke();

    // Mini bottom wave
    ctx.strokeStyle = 'var(--neon-cyan)';
    ctx.beginPath();
    for (let x = offset + 15; x < canvas.width - offset - 15; x += 10) {
      const cyw = canvas.height - offset - 8 + Math.sin(angleRef.current * 8 + x * 0.1) * 3;
      if (x === offset + 15) {
        ctx.moveTo(x, cyw);
      } else {
        ctx.lineTo(x, cyw);
      }
    }
    ctx.stroke();
  };

  return (
    <div className="glass-panel" style={{
      padding: '20px',
      borderRadius: '8px',
      display: 'flex',
      flexDirection: 'column',
      gap: '15px',
      height: '100%'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '1px solid var(--border-color)',
        paddingBottom: '8px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Eye size={16} className="text-glow-cyan" style={{ color: 'var(--neon-cyan)' }} />
          <h3 className="font-mono" style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Cybernetic Optic HUD
          </h3>
        </div>

        {/* Filters selectors tabs */}
        <div style={{ display: 'flex', gap: '4px' }}>
          {(['cortex', 'thermal', 'sonar', 'threat'] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className="font-mono"
              style={{
                fontSize: '9px',
                padding: '3px 8px',
                background: activeFilter === filter ? 'rgba(0, 240, 255, 0.15)' : 'var(--bg-element)',
                color: activeFilter === filter ? 'var(--neon-cyan)' : 'var(--text-secondary)',
                border: `1px solid ${activeFilter === filter ? 'var(--neon-cyan)' : 'var(--border-color-muted)'}`,
                cursor: 'pointer',
                borderRadius: '3px',
                textTransform: 'uppercase',
                transition: 'all 0.2s ease',
              }}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      <div style={{
        flex: 1,
        position: 'relative',
        borderRadius: '6px',
        overflow: 'hidden',
        border: '1px solid var(--border-color)',
        backgroundColor: '#030508',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <canvas
          ref={canvasRef}
          style={{
            width: '100%',
            height: '100%',
            display: 'block',
            objectFit: 'contain'
          }}
        />

        {/* Viewport hazard scanlines */}
        <div className="crt-overlay" style={{ opacity: 0.1, position: 'absolute' }} />
      </div>

      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: '10px',
        color: 'var(--text-secondary)'
      }} className="font-mono">
        <div style={{ display: 'flex', gap: '15px' }}>
          <span>LENS_RESOLUTION: 8K_HOLOGRAPHIC</span>
          <span>FOCUS: AUTO_BIOMETRIC</span>
        </div>
        <div>
          <span style={{ color: 'var(--neon-cyan)' }}>HUD_COEFFICIENT: 1.024</span>
        </div>
      </div>
    </div>
  );
};
