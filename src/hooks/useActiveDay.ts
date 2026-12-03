import { useCallback, useState } from 'react';

/** The day under the pointer or focus, with the square the popover anchors to. */
export interface ActiveDay {
  readonly date: string;
  readonly element: Element;
}

export interface ActiveDayState {
  readonly activeDay: ActiveDay | undefined;
  readonly activate: (date: string, element: Element) => void;
  readonly clear: () => void;
}

export function useActiveDay(): ActiveDayState {
  const [activeDay, setActiveDay] = useState<ActiveDay | undefined>(undefined);

  const activate = useCallback((date: string, element: Element) => {
    setActiveDay((current) => {
      const isSameDay = current?.date === date && current.element === element;
      return isSameDay ? current : { date, element };
    });
  }, []);

  const clear = useCallback(() => setActiveDay(undefined), []);

  return { activeDay, activate, clear };
}
