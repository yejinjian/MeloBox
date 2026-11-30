import type { Delivery } from "./types.js";

type DeliveryHandler = (delivery: Delivery) => void;

/** 按 clientId 扇出 delivery，供 SSE 长连接即时推送。 */
export function createDeliveryBus() {
  const listeners = new Map<string, Set<DeliveryHandler>>();

  function subscribe(clientId: string, handler: DeliveryHandler): () => void {
    let set = listeners.get(clientId);
    if (!set) {
      set = new Set();
      listeners.set(clientId, set);
    }
    set.add(handler);
    return () => {
      set!.delete(handler);
      if (set!.size === 0) listeners.delete(clientId);
    };
  }

  function publish(clientId: string, delivery: Delivery): void {
    const set = listeners.get(clientId);
    if (!set) return;
    for (const handler of set) handler(delivery);
  }

  function listenerCount(clientId: string): number {
    return listeners.get(clientId)?.size ?? 0;
  }

  return { subscribe, publish, listenerCount };
}

export type DeliveryBus = ReturnType<typeof createDeliveryBus>;
