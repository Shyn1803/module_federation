type EventCallback = (payload: unknown) => void;

interface PBCSDK {
  callAPI: (pbc: string, method: string, path: string, body?: unknown) => Promise<unknown>;
  subscribe: (eventType: string, callback: EventCallback) => () => void;
  emit: (eventType: string, payload: unknown) => void;
  setToken: (token: string | null) => void;
  getToken: () => string | null;
}

const API_PORTS: Record<string, number> = {
  order: 4001,
  inventory: 4002,
  payment: 4003,
  auth: 4004,
  events: 4000,
};

let authToken: string | null = null;
const subscribers = new Map<string, Set<EventCallback>>();

function getSubscribers(eventType: string): Set<EventCallback> {
  if (!subscribers.has(eventType)) {
    subscribers.set(eventType, new Set());
  }
  return subscribers.get(eventType)!;
}

const sdk: PBCSDK = {
  async callAPI(pbc: string, method: string, path: string, body?: unknown) {
    const port = API_PORTS[pbc];
    if (!port) throw new Error(`Unknown PBC: ${pbc}`);

    const url = `http://localhost:${port}${path}`;
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }

    const options: RequestInit = { method, headers };
    if (body && method !== 'GET') {
      options.body = JSON.stringify(body);
    }

    const response = await fetch(url, options);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || `API call failed: ${response.status}`);
    }
    return data;
  },

  subscribe(eventType: string, callback: EventCallback) {
    const subs = getSubscribers(eventType);
    subs.add(callback);
    return () => { subs.delete(callback); };
  },

  emit(eventType: string, payload: unknown) {
    window.postMessage({ type: 'PBC_EVENT', event: { topic: eventType, payload } }, '*');
  },

  setToken(token: string | null) {
    authToken = token;
  },

  getToken() {
    return authToken;
  },
};

function handleMessage(event: MessageEvent) {
  if (event.data?.type !== 'PBC_EVENT') return;
  const { topic, payload } = event.data.event;
  const subs = getSubscribers(topic);
  subs.forEach((cb) => {
    try { cb(payload); } catch (err) {
      console.error(`[PBC SDK] Error in subscriber for ${topic}:`, err);
    }
  });
}

export function initPBCSDK() {
  if (typeof window === 'undefined') return;
  if ((window as any).__PBC_SDK__) return;
  window.addEventListener('message', handleMessage);
  (window as any).__PBC_SDK__ = sdk;
  console.log('[PBC SDK] Initialized');
}

export function getPBCSDK(): PBCSDK {
  if (typeof window !== 'undefined' && (window as any).__PBC_SDK__) {
    return (window as any).__PBC_SDK__;
  }
  return sdk;
}

export type { PBCSDK };
