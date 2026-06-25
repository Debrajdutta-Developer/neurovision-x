/**
 * Tauri Bridge Utility
 * Handles communication with the Rust backend and SQLite database.
 * If running in a web sandbox (npm run dev inside the browser), it falls back to a simulated core.
 */

// Define type for Tauri APIs if they exist on window
declare global {
  interface Window {
    __TAURI_METADATA__?: unknown;
    __TAURI__?: {
      invoke<T>(cmd: string, args?: Record<string, unknown>): Promise<T>;
    };
  }
}

export interface SecurityEvent {
  id: string;
  timestamp: string;
  severity: 'info' | 'warn' | 'critical';
  event: string;
  details: string;
  sessionId: string;
}

export interface SessionProfile {
  id: string;
  name: string;
  color: string;
  proxyEnabled: boolean;
  proxyRoute: string;
  userAgent: string;
  canvasFingerprint: string;
  screenResolution: string;
  platform: string;
}

export const isTauri = (): boolean => {
  return typeof window !== 'undefined' && window.__TAURI__ !== undefined;
};

/**
 * Invokes a command via the Tauri Rust backend.
 * Falls back to mock responses if not running in the Tauri container.
 */
export async function invokeBackend<T>(
  command: string,
  args: Record<string, unknown> = {},
  fallbackValue: T
): Promise<T> {
  if (isTauri() && window.__TAURI__) {
    try {
      console.log(`[Tauri Core] Invoking command: ${command}`, args);
      return await window.__TAURI__.invoke<T>(command, args);
    } catch (error) {
      console.error(`[Tauri Core Error] Command "${command}" failed:`, error);
      return fallbackValue;
    }
  } else {
    // In web browser preview mode, log the simulated command
    console.log(`[Simulated Core] Invoking command: ${command}`, args);
    return new Promise((resolve) => {
      setTimeout(() => resolve(fallbackValue), 80);
    });
  }
}

// Global variable representing our simulated SQLite database in the browser
let mockSqliteEvents: SecurityEvent[] = [
  {
    id: 'evt-001',
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    severity: 'info',
    event: 'SQLite Core Initialized',
    details: 'Database local.db opened. Integrity verification: OK.',
    sessionId: 'system'
  },
  {
    id: 'evt-002',
    timestamp: new Date(Date.now() - 3000000).toISOString(),
    severity: 'info',
    event: 'Zero Trust Proxy Layer Active',
    details: 'Default routing node set to standard-us.',
    sessionId: 'system'
  },
  {
    id: 'evt-003',
    timestamp: new Date(Date.now() - 1200000).toISOString(),
    severity: 'warn',
    event: 'Fingerprint Rotated',
    details: 'Anti-fingerprinting agent generated fresh entropy matrix.',
    sessionId: 'system'
  }
];

export const tauriDb = {
  /**
   * Log a security incident to SQLite via Tauri
   */
  async logSecurityEvent(event: Omit<SecurityEvent, 'id' | 'timestamp'>): Promise<SecurityEvent> {
    const newEvent: SecurityEvent = {
      ...event,
      id: `evt-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString()
    };

    if (isTauri()) {
      return await invokeBackend<SecurityEvent>('log_security_event', { event: newEvent }, newEvent);
    } else {
      mockSqliteEvents.unshift(newEvent);
      return newEvent;
    }
  },

  /**
   * Fetch all threat and security logs from the database
   */
  async getSecurityEvents(): Promise<SecurityEvent[]> {
    if (isTauri()) {
      return await invokeBackend<SecurityEvent[]>('get_security_events', {}, []);
    } else {
      return [...mockSqliteEvents];
    }
  },

  /**
   * Clears database logs
   */
  async clearSecurityEvents(): Promise<boolean> {
    if (isTauri()) {
      return await invokeBackend<boolean>('clear_security_events', {}, true);
    } else {
      mockSqliteEvents = [];
      return true;
    }
  },

  /**
   * Ephemerally rotates a profile fingerprint
   */
  async generateFingerprint(platform: string): Promise<{
    userAgent: string;
    canvasHash: string;
    screenResolution: string;
    platform: string;
  }> {
    const agents = {
      windows: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
      macos: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15',
      linux: 'Mozilla/5.0 (X11; Linux x86_64; rv:127.0) Gecko/20100101 Firefox/127.0'
    };

    const resolutions = ['1920x1080', '2560x1440', '1440x900', '1366x768'];
    const selectedRes = resolutions[Math.floor(Math.random() * resolutions.length)];
    const selectedUa = agents[platform as keyof typeof agents] || agents.linux;
    const mockHash = '0x' + Array.from({ length: 16 }, () => Math.floor(Math.random() * 16).toString(16)).join('');

    const fingerprint = {
      userAgent: selectedUa,
      canvasHash: mockHash,
      screenResolution: selectedRes,
      platform: platform.toUpperCase()
    };

    if (isTauri()) {
      return await invokeBackend('generate_fingerprint_profile', { platform }, fingerprint);
    } else {
      return fingerprint;
    }
  }
};
