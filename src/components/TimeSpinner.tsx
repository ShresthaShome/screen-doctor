import { useEffect, useState } from "react";
import "./TimeSpinner.css";

export default function TimeSpinner({
  timer,
}: {
  timer: (seconds: number) => void;
}) {
  const [time, setTime] = useState({ h: 0, m: 0, s: 0 });
  const [active, setActive] = useState("s");
  const [holdTimer, setHoldTimer] = useState<any>(null);

  useEffect(() => {
    timer(time.h * 3600 + time.m * 60 + time.s);
  }, [time]);

  const clamp = (v: number, max: number) => (v < 0 ? max : v > max ? 0 : v);

  const step = async (dir: number) => {
    setTime((t) => {
      const copy = { ...t };
      if (active === "h") copy.h = clamp(t.h + dir, 23);
      if (active === "m") copy.m = clamp(t.m + dir, 59);
      if (active === "s") copy.s = clamp(t.s + dir, 59);
      return copy;
    });
  };

  const pad = (n: number) => n.toString().padStart(2, "0");

  const startHold = (dir: number) => {
    step(dir);

    const delay = setTimeout(() => {
      const miniTimer = setInterval(() => step(dir), 80);
      setHoldTimer(miniTimer);
    }, 400);

    setHoldTimer(delay);
  };

  const stopHold = () => {
    if (holdTimer) {
      clearInterval(holdTimer);
      setHoldTimer(null);
    }
  };

  return (
    <div className="timebox">
      <div className="display">
        <span
          className={active === "h" ? "sel" : ""}
          onClick={() => setActive("h")}
        >
          {pad(time.h)}
        </span>
        :
        <span
          className={active === "m" ? "sel" : ""}
          onClick={() => setActive("m")}
        >
          {pad(time.m)}
        </span>
        :
        <span
          className={active === "s" ? "sel" : ""}
          onClick={() => setActive("s")}
        >
          {pad(time.s)}
        </span>
      </div>

      <div className="arrows">
        <button
          onMouseDown={() => startHold(1)}
          onMouseUp={stopHold}
          onMouseLeave={stopHold}
        >
          ▲
        </button>

        <button
          onMouseDown={() => startHold(-1)}
          onMouseUp={stopHold}
          onMouseLeave={stopHold}
        >
          ▼
        </button>
      </div>
    </div>
  );
}
