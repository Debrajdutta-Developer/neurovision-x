import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

// Types for the simulator
export type SystemStatus = 'CALIBRATING' | 'STABLE' | 'OVERLOAD' | 'SYNCHRONIZED';
export type OpticFilter = 'thermal' | 'sonar' | 'threat' | 'cortex';

export interface LogEntry {
  timestamp: string;
  text: string;
  type: 'info' | 'success' | 'warn' | 'error' | 'input';
}

export interface LobeState {
  name: string;
  activity: number; // 0 to 100
  dopamine: number; // 0 to 100
  serotonin: number; // 0 to 100
  adrenaline: number; // 0 to 100
  status: 'OPTIMAL' | 'HYPERACTIVE' | 'DORMANT' | 'OVERLOADED';
}

interface NeuroContextType {
  // Global States
  soundEnabled: boolean;
  setSoundEnabled: (val: boolean) => void;
  crtEnabled: boolean;
  setCrtEnabled: (val: boolean) => void;
  syncRate: number;
  setSyncRate: (val: number) => void;
  latency: number;
  coreTemp: number;
  stressLevel: number;
  heartRate: number;
  systemStatus: SystemStatus;
  setSystemStatus: (status: SystemStatus) => void;
  activeFilter: OpticFilter;
  setActiveFilter: (filter: OpticFilter) => void;
  
  // Implants/Calibrators
  calibrators: {
    visual: number;
    motor: number;
    auditory: number;
    cognitive: number;
    memory: number;
  };
  updateCalibrator: (name: string, value: number) => void;
  
  // Doses
  doses: {
    dopamine: number;
    adrenaline: number;
    serotonin: number;
    endorphins: number;
  };
  injectDose: (type: 'dopamine' | 'adrenaline' | 'serotonin' | 'endorphins') => void;
  
  // Brain Lobes
  lobes: Record<string, LobeState>;
  selectedLobeId: string;
  setSelectedLobeId: (id: string) => void;
  adjustLobeActivity: (lobeId: string, activity: number) => void;
  triggerOverdrive: (lobeId: string) => void;

  // Games State
  syncGame: {
    userFreq: number;
    userAmp: number;
    targetFreq: number;
    targetAmp: number;
    active: boolean;
    setUserFreq: (f: number) => void;
    setUserAmp: (a: number) => void;
    checkMatch: () => void;
  };
  
  // Terminal Console
  logs: LogEntry[];
  addLog: (text: string, type?: LogEntry['type']) => void;
  clearLogs: () => void;
  executeCommand: (cmd: string) => void;

  // Audio Synth triggers
  playSynthSound: (type: 'click' | 'success' | 'warning' | 'inject' | 'beep') => void;
}

const NeuroContext = createContext<NeuroContextType | undefined>(undefined);

export const useNeuro = () => {
  const context = useContext(NeuroContext);
  if (!context) throw new Error('useNeuro must be used within a NeuroProvider');
  return context;
};

export const NeuroProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Sound & Visual toggles
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [crtEnabled, setCrtEnabled] = useState(true);

  // Audio Context Ref for Web Audio API
  const audioCtxRef = useRef<AudioContext | null>(null);
  const humOscRef = useRef<OscillatorNode | null>(null);
  const humGainRef = useRef<GainNode | null>(null);

  // Global Telemetry
  const [syncRate, setSyncRate] = useState(74.8);
  const [latency, setLatency] = useState(2.8);
  const [coreTemp, setCoreTemp] = useState(36.8);
  const [stressLevel, setStressLevel] = useState(34);
  const [heartRate, setHeartRate] = useState(72);
  const [systemStatus, setSystemStatus] = useState<SystemStatus>('CALIBRATING');
  const [activeFilter, setActiveFilter] = useState<OpticFilter>('cortex');

  // Calibrators
  const [calibrators, setCalibrators] = useState({
    visual: 65,
    motor: 70,
    auditory: 50,
    cognitive: 80,
    memory: 55,
  });

  // Doses
  const [doses, setDoses] = useState({
    dopamine: 45,
    adrenaline: 30,
    serotonin: 55,
    endorphins: 20,
  });

  // Brain Lobe State
  const [lobes, setLobes] = useState<Record<string, LobeState>>({
    frontal: { name: 'Frontal Lobe', activity: 68, dopamine: 65, serotonin: 60, adrenaline: 40, status: 'OPTIMAL' },
    parietal: { name: 'Parietal Lobe', activity: 54, dopamine: 50, serotonin: 55, adrenaline: 30, status: 'OPTIMAL' },
    occipital: { name: 'Occipital Lobe', activity: 72, dopamine: 55, serotonin: 48, adrenaline: 50, status: 'OPTIMAL' },
    temporal: { name: 'Temporal Lobe', activity: 48, dopamine: 40, serotonin: 70, adrenaline: 35, status: 'OPTIMAL' },
    cerebellum: { name: 'Cerebellum Node', activity: 60, dopamine: 50, serotonin: 50, adrenaline: 45, status: 'OPTIMAL' },
  });
  const [selectedLobeId, setSelectedLobeId] = useState<string>('frontal');

  // Wave Sync Game
  const [userFreq, setUserFreq] = useState(24);
  const [userAmp, setUserAmp] = useState(30);
  const [targetFreq, setTargetFreq] = useState(48);
  const [targetAmp, setTargetAmp] = useState(65);
  const gameActive = true;

  // Terminal Console Logs
  const [logs, setLogs] = useState<LogEntry[]>([
    { timestamp: new Date().toLocaleTimeString(), text: 'NEUROVISION-X (NVX-OS v4.12.0) INITIALIZING...', type: 'info' },
    { timestamp: new Date().toLocaleTimeString(), text: 'ESTABLISHING CYBERNETIC LINK LAYER...', type: 'info' },
    { timestamp: new Date().toLocaleTimeString(), text: 'SYNAPSE OVERLAY ALIGNED: SYNCHRONY 74.8%', type: 'success' },
    { timestamp: new Date().toLocaleTimeString(), text: 'Warning: Cortex calibration required to reach stable state.', type: 'warn' },
    { timestamp: new Date().toLocaleTimeString(), text: 'Enter /help for a list of available CLI signals.', type: 'info' },
  ]);

  // Audio Context Initialization
  useEffect(() => {
    if (soundEnabled) {
      // Create audio context if it doesn't exist
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      // Set up low ambient drone hum (simulating brain machine hum)
      try {
        const osc = ctx.createOscillator();
        const lowpass = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(55, ctx.currentTime); // A1 note
        
        lowpass.type = 'lowpass';
        lowpass.frequency.setValueAtTime(110, ctx.currentTime); // cut harmonics

        gain.gain.setValueAtTime(0.06, ctx.currentTime); // keep it low and ambient

        osc.connect(lowpass);
        lowpass.connect(gain);
        gain.connect(ctx.destination);

        osc.start();

        humOscRef.current = osc;
        humGainRef.current = gain;
      } catch (err) {
        console.error("Failed to start ambient hum", err);
      }
    } else {
      // Disconnect and stop hum
      if (humOscRef.current) {
        try {
          humOscRef.current.stop();
          humOscRef.current.disconnect();
        } catch (e) {}
        humOscRef.current = null;
      }
      if (humGainRef.current) {
        humGainRef.current.disconnect();
        humGainRef.current = null;
      }
    }

    return () => {
      if (humOscRef.current) {
        try {
          humOscRef.current.stop();
          humOscRef.current.disconnect();
        } catch (e) {}
      }
    };
  }, [soundEnabled]);

  // Synthesizer beep triggers
  const playSynthSound = (type: 'click' | 'success' | 'warning' | 'inject' | 'beep') => {
    if (!soundEnabled || !audioCtxRef.current) return;
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') ctx.resume();

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'click') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1200, now);
      osc.frequency.exponentialRampToValueAtTime(150, now + 0.05);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      osc.start(now);
      osc.stop(now + 0.05);
    } else if (type === 'beep') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.start(now);
      osc.stop(now + 0.12);
    } else if (type === 'success') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
      osc.frequency.setValueAtTime(783.99, now + 0.16); // G5
      osc.frequency.setValueAtTime(1046.50, now + 0.24); // C6
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.setValueAtTime(0.1, now + 0.24);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.start(now);
      osc.stop(now + 0.45);
    } else if (type === 'warning') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(130, now);
      osc.frequency.linearRampToValueAtTime(110, now + 0.15);
      osc.frequency.setValueAtTime(130, now + 0.18);
      osc.frequency.linearRampToValueAtTime(110, now + 0.33);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      osc.start(now);
      osc.stop(now + 0.4);
    } else if (type === 'inject') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(200, now);
      osc.frequency.exponentialRampToValueAtTime(1200, now + 0.5);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      osc.start(now);
      osc.stop(now + 0.6);
    }
  };

  // Auto-fluctuate stats slightly to make the dashboard feel "alive"
  useEffect(() => {
    const timer = setInterval(() => {
      // Fluctuating Latency
      setLatency(prev => {
        const jitter = (Math.random() - 0.5) * 0.4;
        const targetBase = systemStatus === 'OVERLOAD' ? 6.2 : 2.1;
        const next = Math.max(0.5, Math.min(10, prev + (targetBase - prev) * 0.15 + jitter));
        return parseFloat(next.toFixed(2));
      });

      // Fluctuating Heart Rate & Stress based on Adrenaline and Active Overdrives
      const hasOverdrive = Object.values(lobes).some(l => l.status === 'OVERLOADED');
      const targetHeartRate = 60 + doses.adrenaline * 0.8 + (hasOverdrive ? 40 : 0) + (systemStatus === 'OVERLOAD' ? 50 : 0);
      setHeartRate(prev => {
        const drift = (targetHeartRate - prev) * 0.1;
        const jitter = (Math.random() - 0.5) * 3;
        return Math.round(Math.max(50, Math.min(200, prev + drift + jitter)));
      });

      // Fluctuating Stress Level based on heart rate & dopamine/serotonin
      const targetStress = Math.max(5, Math.min(99, Math.round(
        (targetHeartRate - 60) * 0.7 - doses.serotonin * 0.3 - doses.endorphins * 0.2 + 25
      )));
      setStressLevel(prev => {
        const drift = (targetStress - prev) * 0.1;
        return Math.round(Math.max(0, Math.min(100, prev + drift)));
      });

      // Core Temperature rises if stress is high or lobes are overdriven
      const targetTemp = 36.5 + (targetHeartRate - 60) * 0.02 + (hasOverdrive ? 1.5 : 0);
      setCoreTemp(prev => {
        const drift = (targetTemp - prev) * 0.05;
        const jitter = (Math.random() - 0.5) * 0.05;
        return parseFloat((prev + drift + jitter).toFixed(1));
      });

      // Lobe activity fluctuations
      setLobes(prev => {
        const updated = { ...prev };
        for (const [id, lobe] of Object.entries(updated)) {
          if (lobe.status === 'OVERLOADED') {
            // High fluctuating activity
            lobe.activity = Math.min(100, Math.max(90, lobe.activity + Math.round((Math.random() - 0.5) * 6)));
          } else {
            // Calm drift around target base
            const baseActivity = 40 + calibrators.cognitive * 0.2 + (id === selectedLobeId ? 15 : 0);
            const drift = (baseActivity - lobe.activity) * 0.1;
            const jitter = (Math.random() - 0.5) * 4;
            lobe.activity = Math.round(Math.max(10, Math.min(95, lobe.activity + drift + jitter)));
          }
        }
        return updated;
      });

      // Slowly sync rate updates based on calibrators align
      setSyncRate(prev => {
        if (systemStatus === 'SYNCHRONIZED') return 100;
        
        // Calculate average calibrator misalignment
        // Assuming perfect alignment is a set of ratios
        const avgCal = (calibrators.visual + calibrators.motor + calibrators.auditory + calibrators.cognitive + calibrators.memory) / 5;
        const hasOverload = Object.values(lobes).some(l => l.status === 'OVERLOADED');
        
        let targetSync = avgCal;
        if (hasOverload) {
          targetSync = Math.max(15, targetSync - 30);
        }

        // Add dose multipliers
        const doseBal = (doses.dopamine + doses.serotonin - doses.adrenaline) / 3;
        targetSync = Math.max(10, Math.min(99.4, targetSync + doseBal * 0.1));

        const drift = (targetSync - prev) * 0.05;
        return parseFloat(Math.min(99.9, Math.max(5, prev + drift)).toFixed(1));
      });

    }, 2000);

    return () => clearInterval(timer);
  }, [calibrators, lobes, doses, selectedLobeId, systemStatus]);

  // Handle system state transition warnings/overloads
  useEffect(() => {
    const hasOverload = Object.values(lobes).some(l => l.status === 'OVERLOADED');
    if (hasOverload && systemStatus !== 'OVERLOAD') {
      setSystemStatus('OVERLOAD');
      addLog('WARNING: CRITICAL FREQUENCY DIVERGENCE DETECTED. LOBE OVERLOAD!', 'error');
      playSynthSound('warning');
    } else if (!hasOverload && systemStatus === 'OVERLOAD') {
      setSystemStatus('CALIBRATING');
      addLog('Lobe overload cleared. Resuming neural sync sweep...', 'info');
      playSynthSound('beep');
    }
  }, [lobes]);

  // Calibrator update handler
  const updateCalibrator = (name: string, value: number) => {
    setCalibrators(prev => ({ ...prev, [name]: value }));
    playSynthSound('click');
  };

  // Inject neural chemical doses
  const injectDose = (type: 'dopamine' | 'adrenaline' | 'serotonin' | 'endorphins') => {
    playSynthSound('inject');
    addLog(`INJECTING MICRO-DOSE: ${type.toUpperCase()}...`, 'info');
    
    setDoses(prev => {
      const current = prev[type];
      const added = Math.min(100, current + 25);
      return { ...prev, [type]: added };
    });

    // Side effects on other lobes and metrics
    setTimeout(() => {
      if (type === 'adrenaline') {
        addLog('Adrenaline surge active. Heart rate spiking. Gamma wave activity boosted.', 'warn');
        setHeartRate(h => Math.min(180, h + 30));
        setStressLevel(s => Math.min(100, s + 15));
      } else if (type === 'serotonin') {
        addLog('Serotonin infusion complete. Cognitive stress dampening. Alpha waves stabilizing.', 'success');
        setStressLevel(s => Math.max(5, s - 20));
        setHeartRate(h => Math.max(55, h - 10));
      } else if (type === 'dopamine') {
        addLog('Dopamine flood initiated. Focus calibrators locked. Neural sync accelerated.', 'success');
        setSyncRate(s => Math.min(99.9, s + 3));
      } else if (type === 'endorphins') {
        addLog('Endorphin receptors saturated. Synaptic neural pain gate closed. Theta waves active.', 'info');
      }
    }, 600);
  };

  // Adjust Lobe Activity
  const adjustLobeActivity = (lobeId: string, activity: number) => {
    setLobes(prev => {
      const lobe = prev[lobeId];
      let status: LobeState['status'] = 'OPTIMAL';
      if (activity > 85) status = 'HYPERACTIVE';
      else if (activity < 30) status = 'DORMANT';
      
      return {
        ...prev,
        [lobeId]: {
          ...lobe,
          activity,
          status
        }
      };
    });
    playSynthSound('click');
  };

  // Trigger Overdrive on Lobe
  const triggerOverdrive = (lobeId: string) => {
    const lobe = lobes[lobeId];
    if (lobe.status === 'OVERLOADED') {
      // Disarm
      setLobes(prev => ({
        ...prev,
        [lobeId]: { ...lobe, status: 'OPTIMAL', activity: 60 }
      }));
      addLog(`Disarmed ${lobe.name} overdrive. System stabilizing.`, 'info');
      playSynthSound('beep');
    } else {
      // Engage
      setLobes(prev => ({
        ...prev,
        [lobeId]: { ...lobe, status: 'OVERLOADED', activity: 100 }
      }));
      addLog(`CRITICAL COMMAND: OVERLOAD CORE TRIGGERED ON ${lobe.name.toUpperCase()}!`, 'error');
      playSynthSound('warning');
    }
  };

  // Wave Sync Game Check
  const checkWaveMatch = () => {
    const freqDiff = Math.abs(userFreq - targetFreq);
    const ampDiff = Math.abs(userAmp - targetAmp);

    if (freqDiff <= 2 && ampDiff <= 3) {
      // Match!
      playSynthSound('success');
      setSystemStatus('SYNCHRONIZED');
      setSyncRate(100);
      addLog('NEURAL FREQUENCY HARMONIC ACHIEVED! SYSTEM LOCKED IN SYNCHRONIZED STATE.', 'success');
      
      // Spawn new wave after 5 seconds to let them enjoy it
      setTimeout(() => {
        const nextFreq = Math.round(20 + Math.random() * 60);
        const nextAmp = Math.round(20 + Math.random() * 60);
        setTargetFreq(nextFreq);
        setTargetAmp(nextAmp);
        setSystemStatus('STABLE');
        setSyncRate(95);
        addLog(`Next synaptic gate target set: Freq ${nextFreq}Hz, Amp ${nextAmp}%.`, 'info');
      }, 6000);
    } else {
      playSynthSound('click');
    }
  };

  // Add Log Entry
  const addLog = (text: string, type: LogEntry['type'] = 'info') => {
    const entry: LogEntry = {
      timestamp: new Date().toLocaleTimeString(),
      text,
      type
    };
    setLogs(prev => [...prev.slice(-39), entry]); // keep last 40 logs
  };

  const clearLogs = () => {
    setLogs([]);
  };

  // CLI Command Processor
  const executeCommand = (cmdStr: string) => {
    const cleanCmd = cmdStr.trim();
    if (!cleanCmd) return;

    addLog(cleanCmd, 'input');
    playSynthSound('click');

    const parts = cleanCmd.split(' ');
    const cmd = parts[0].toLowerCase();
    const arg1 = parts[1]?.toLowerCase();
    const arg2 = parts[2]?.toLowerCase();

    setTimeout(() => {
      switch (cmd) {
        case '/help':
          addLog('AVAILABLE DIRECTIVES:', 'info');
          addLog('  /sync                        Initiate neural diagnostic sync', 'info');
          addLog('  /inject [chemical]           Inject [dopamine|adrenaline|serotonin|endorphins]', 'info');
          addLog('  /overdrive [lobe]            Toggle core override on [frontal|parietal|occipital|temporal|cerebellum]', 'info');
          addLog('  /filter [type]               Set lens to [thermal|sonar|threat|cortex]', 'info');
          addLog('  /calibrate [cal] [val]       Calibrate [visual|motor|auditory|cognitive|memory] to value (0-100)', 'info');
          addLog('  /sound [on|off]              Enable or disable cybernetic audio synthesis', 'info');
          addLog('  /clear                       Purge terminal output history', 'info');
          addLog('  /reboot                      Full system core neural interface reload', 'info');
          break;

        case '/sync':
          addLog('Running telemetry sync diagnostic...', 'info');
          const success = Math.random() > 0.3;
          if (success) {
            setSyncRate(s => Math.min(100, s + 4.5));
            addLog('Diagnostics complete. Synaptic alignment offset optimization applied.', 'success');
            playSynthSound('beep');
          } else {
            addLog('Sync sweep completed. Drift alignment failed due to cognitive entropy.', 'warn');
            playSynthSound('warning');
          }
          break;

        case '/inject':
          if (arg1 === 'dopamine' || arg1 === 'adrenaline' || arg1 === 'serotonin' || arg1 === 'endorphins') {
            injectDose(arg1);
          } else {
            addLog('Error: Unknown neuro-chemical agent. Use: /inject [dopamine|adrenaline|serotonin|endorphins]', 'error');
            playSynthSound('warning');
          }
          break;

        case '/overdrive':
          if (lobes[arg1]) {
            triggerOverdrive(arg1);
          } else {
            addLog('Error: Unrecognized cortex lobe ID. Options: frontal, parietal, occipital, temporal, cerebellum', 'error');
            playSynthSound('warning');
          }
          break;

        case '/filter':
          if (arg1 === 'thermal' || arg1 === 'sonar' || arg1 === 'threat' || arg1 === 'cortex') {
            setActiveFilter(arg1);
            addLog(`Optic feed lens swapped to: ${arg1.toUpperCase()}`, 'success');
            playSynthSound('beep');
          } else {
            addLog('Error: Filter must be thermal, sonar, threat, or cortex.', 'error');
            playSynthSound('warning');
          }
          break;

        case '/calibrate':
          if (calibrators.hasOwnProperty(arg1) && !isNaN(Number(arg2))) {
            const val = Math.max(0, Math.min(100, Number(arg2)));
            updateCalibrator(arg1, val);
            addLog(`Calibrator [${arg1}] updated to ${val}%`, 'success');
          } else {
            addLog('Usage: /calibrate [visual|motor|auditory|cognitive|memory] [0-100]', 'error');
            playSynthSound('warning');
          }
          break;

        case '/sound':
          if (arg1 === 'on' || arg1 === '1') {
            setSoundEnabled(true);
            addLog('Cybernetic audio feedback drone ENABLED.', 'success');
          } else if (arg1 === 'off' || arg1 === '0') {
            setSoundEnabled(false);
            addLog('Cybernetic audio feedback drone MUTED.', 'info');
          } else {
            addLog('Usage: /sound [on|off]', 'error');
          }
          break;

        case '/clear':
          clearLogs();
          break;

        case '/reboot':
          addLog('INITIATING EMERGENCY NVX-CORE REBOOT PROTOCOL...', 'error');
          playSynthSound('warning');
          setTimeout(() => {
            setSyncRate(45.0);
            setHeartRate(70);
            setStressLevel(20);
            setCoreTemp(36.6);
            setDoses({ dopamine: 30, adrenaline: 20, serotonin: 40, endorphins: 20 });
            setCalibrators({ visual: 50, motor: 50, auditory: 50, cognitive: 50, memory: 50 });
            setSystemStatus('CALIBRATING');
            setLobes({
              frontal: { name: 'Frontal Lobe', activity: 50, dopamine: 50, serotonin: 50, adrenaline: 50, status: 'OPTIMAL' },
              parietal: { name: 'Parietal Lobe', activity: 50, dopamine: 50, serotonin: 50, adrenaline: 50, status: 'OPTIMAL' },
              occipital: { name: 'Occipital Lobe', activity: 50, dopamine: 50, serotonin: 50, adrenaline: 50, status: 'OPTIMAL' },
              temporal: { name: 'Temporal Lobe', activity: 50, dopamine: 50, serotonin: 50, adrenaline: 50, status: 'OPTIMAL' },
              cerebellum: { name: 'Cerebellum Node', activity: 50, dopamine: 50, serotonin: 50, adrenaline: 50, status: 'OPTIMAL' },
            });
            addLog('REBOOT PROTOCOL COMPLETE. NEURO-IMPLANTS RE-ENGAGED.', 'success');
            playSynthSound('success');
          }, 1500);
          break;

        default:
          addLog(`Error: Command direct signal "${cmd}" not recognized. Type /help for assistance.`, 'error');
          playSynthSound('warning');
          break;
      }
    }, 100);
  };

  return (
    <NeuroContext.Provider value={{
      soundEnabled,
      setSoundEnabled,
      crtEnabled,
      setCrtEnabled,
      syncRate,
      setSyncRate,
      latency,
      coreTemp,
      stressLevel,
      heartRate,
      systemStatus,
      setSystemStatus,
      activeFilter,
      setActiveFilter,
      
      calibrators,
      updateCalibrator,
      
      doses,
      injectDose,
      
      lobes,
      selectedLobeId,
      setSelectedLobeId,
      adjustLobeActivity,
      triggerOverdrive,

      syncGame: {
        userFreq,
        userAmp,
        targetFreq,
        targetAmp,
        active: gameActive,
        setUserFreq,
        setUserAmp,
        checkMatch: checkWaveMatch,
      },
      
      logs,
      addLog,
      clearLogs,
      executeCommand,

      playSynthSound
    }}>
      {children}
    </NeuroContext.Provider>
  );
};
