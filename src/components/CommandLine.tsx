import React, { useState, useRef, useEffect } from 'react';
import { useNeuro, LogEntry } from '../context/NeuroContext';
import { Terminal, CornerDownLeft } from 'lucide-react';

export const CommandLine: React.FC = () => {
  const { logs, executeCommand } = useNeuro();
  const [inputVal, setInputVal] = useState('');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Auto-scroll logs to bottom
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [logs]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;
    executeCommand(inputVal);
    setInputVal('');
  };

  const handleQuickAction = (cmd: string) => {
    executeCommand(cmd);
  };

  const getLogStyle = (type: LogEntry['type']) => {
    switch (type) {
      case 'success':
        return { color: 'var(--neon-green)', textShadow: '0 0 5px rgba(0, 255, 102, 0.2)' };
      case 'warn':
        return { color: 'var(--neon-amber)', textShadow: '0 0 5px rgba(255, 184, 0, 0.2)' };
      case 'error':
        return { color: 'var(--neon-magenta)', textShadow: '0 0 5px rgba(255, 0, 85, 0.2)' };
      case 'input':
        return { color: 'var(--neon-cyan)', textShadow: '0 0 5px rgba(0, 240, 255, 0.2)' };
      default:
        return { color: 'var(--text-secondary)' };
    }
  };

  return (
    <div className="glass-panel font-mono" style={{
      padding: '15px',
      borderRadius: '8px',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      gap: '10px',
      backgroundColor: 'rgba(5, 7, 10, 0.95)',
      border: '1px solid var(--border-color)'
    }}>
      {/* Header bar */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '1px solid var(--border-color-muted)',
        paddingBottom: '6px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Terminal size={14} style={{ color: 'var(--neon-cyan)' }} />
          <span style={{ fontSize: '11px', color: 'var(--text-primary)', letterSpacing: '1px' }}>NEURAL CORE TELEMETRY CLI</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            backgroundColor: 'var(--neon-cyan)',
            animation: 'cyber-pulse 1s infinite'
          }} />
          <span style={{ fontSize: '9px', color: 'var(--text-muted)' }}>NVX_CONSOLE_SYS</span>
        </div>
      </div>

      {/* Logs output viewport */}
      <div
        ref={containerRef}
        style={{
          flex: 1,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
          paddingRight: '5px',
          fontSize: '11px',
          lineHeight: '1.4'
        }}
      >
        {logs.map((log, idx) => (
          <div key={idx} style={{ display: 'flex', gap: '8px', alignItems: 'flex-start' }}>
            <span style={{ color: 'var(--text-muted)', flexShrink: 0 }}>[{log.timestamp}]</span>
            {log.type === 'input' && <span style={{ color: 'var(--neon-cyan)', flexShrink: 0 }}>&gt;</span>}
            <span style={{ ...getLogStyle(log.type), wordBreak: 'break-all' }}>{log.text}</span>
          </div>
        ))}
        {logs.length === 0 && (
          <div style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '20px' }}>
            Console output clear. Enter directives below.
          </div>
        )}
      </div>

      {/* Quick shortcuts suggestions */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '4px',
        padding: '2px 0',
        borderTop: '1px solid var(--border-color-muted)'
      }}>
        <span style={{ fontSize: '9px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', marginRight: '4px' }}>
          QUICK ACTIONS:
        </span>
        {[
          { label: 'HELP', cmd: '/help' },
          { label: 'SYNC', cmd: '/sync' },
          { label: 'OVERDRIVE_FRONTAL', cmd: '/overdrive frontal' },
          { label: 'DOSE_DOPAMINE', cmd: '/inject dopamine' },
          { label: 'FILTER_THERMAL', cmd: '/filter thermal' },
          { label: 'FILTER_CORTEX', cmd: '/filter cortex' },
          { label: 'REBOOT', cmd: '/reboot' },
        ].map((act, i) => (
          <button
            key={i}
            onClick={() => handleQuickAction(act.cmd)}
            style={{
              background: 'var(--bg-element)',
              color: 'var(--text-secondary)',
              border: '1px solid var(--border-color-muted)',
              borderRadius: '3px',
              padding: '2px 6px',
              fontSize: '9px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = 'var(--neon-cyan)';
              e.currentTarget.style.borderColor = 'var(--neon-cyan)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = 'var(--text-secondary)';
              e.currentTarget.style.borderColor = 'var(--border-color-muted)';
            }}
          >
            {act.label}
          </button>
        ))}
      </div>

      {/* Console input form */}
      <form
        onSubmit={handleSubmit}
        style={{
          display: 'flex',
          alignItems: 'center',
          backgroundColor: 'var(--bg-element)',
          border: '1px solid var(--border-color)',
          borderRadius: '4px',
          padding: '4px 8px'
        }}
      >
        <span style={{ color: 'var(--neon-cyan)', marginRight: '8px', fontSize: '12px', fontWeight: 'bold' }}>&gt;</span>
        <input
          ref={inputRef}
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          placeholder="Enter shell directives... (type /help for commands)"
          style={{
            flex: 1,
            background: 'transparent',
            border: 'none',
            outline: 'none',
            color: 'var(--neon-cyan)',
            fontFamily: 'Share Tech Mono, monospace',
            fontSize: '12px',
          }}
        />
        <button
          type="submit"
          style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            padding: '2px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'color 0.2s'
          }}
          onMouseEnter={(e) => e.currentTarget.style.color = 'var(--neon-cyan)'}
          onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
        >
          <CornerDownLeft size={14} />
        </button>
      </form>
    </div>
  );
};
