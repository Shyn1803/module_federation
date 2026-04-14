import { EventEmitter } from 'events';
import type { EventTopic, EventPayloadMap, PBCEvent } from '@pbc/types';

class PBCEventBus {
  private emitter = new EventEmitter();
  private log: PBCEvent[] = [];

  constructor() {
    this.emitter.setMaxListeners(50);
  }

  emit<T extends EventTopic>(
    topic: T,
    payload: T extends keyof EventPayloadMap ? EventPayloadMap[T] : unknown,
    source: string,
  ) {
    const event: PBCEvent<T> = {
      topic,
      payload,
      timestamp: Date.now(),
      source,
    };

    this.log.push(event as PBCEvent);
    console.log(
      `\n[EventBus] ${source} -> ${topic}`,
      JSON.stringify(payload, null, 2),
    );

    setTimeout(() => {
      this.emitter.emit(topic, event);
    }, 50);
  }

  on<T extends EventTopic>(
    topic: T,
    handler: (event: PBCEvent<T>) => void | Promise<void>,
  ) {
    this.emitter.on(topic, handler);
    console.log(`[EventBus] Registered handler for: ${topic}`);
  }

  getLog(): PBCEvent[] {
    return [...this.log];
  }

  clearLog() {
    this.log = [];
  }
}

export const eventBus = new PBCEventBus();
export type { PBCEventBus };
