import { useSyncExternalStore } from 'react';

/**
 * One shared once-a-second clock for live timers.
 *
 * Each timer subscribes on its own and re-renders only when the value it reads
 * changes, so a board with dozens of timers updates a few text nodes each
 * second rather than re-rendering every card. That matters on slow screens
 * (a classroom Raspberry Pi): re-rendering the board each second also made
 * framer-motion re-measure every card, and the auto-scroll stuttered.
 */
const listeners = new Set<() => void>();
let current = Date.now();
let timer: ReturnType<typeof setInterval> | null = null;

function subscribe(listener: () => void) {
    listeners.add(listener);
    if (!timer) {
        current = Date.now();
        timer = setInterval(() => {
            current = Date.now();
            listeners.forEach((l) => l());
        }, 1000);
    }
    return () => {
        listeners.delete(listener);
        if (!listeners.size && timer) {
            clearInterval(timer);
            timer = null;
        }
    };
}

/**
 * Read something derived from the current time, refreshed every second.
 * `select` must return a primitive (string, number, boolean): the component
 * re-renders only when that value changes.
 */
export function useClock<T extends string | number | boolean | null>(select: (now: number) => T): T {
    return useSyncExternalStore(subscribe, () => select(current));
}
