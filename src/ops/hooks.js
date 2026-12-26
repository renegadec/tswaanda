import { useMemo, useState } from "react";
import { addDaysISO, todayISO, rangeFor } from "./analytics.js";
import { useStoredState } from "./store.jsx";

/** Period state shared by the Overview and Analysis pages. */
export function usePeriod(defaultPeriod = "this-month") {
  const today = todayISO();
  const [period, setPeriod] = useStoredState("tswaanda.ops.period.v1", defaultPeriod);
  const [custom, setCustom] = useState(() => ({
    from: addDaysISO(today, -29),
    to: today,
  }));

  const range = useMemo(
    () => rangeFor(period, today, custom),
    // The object is rebuilt only when a period input changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [period, today, custom.from, custom.to]
  );

  return { period, setPeriod, custom, setCustom, range, today };
}
