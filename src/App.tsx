import { useEffect, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import "./App.css";
import TimeSpinner from "./components/TimeSpinner";
import { WebviewWindow } from "@tauri-apps/api/webviewWindow";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { emit, listen } from "@tauri-apps/api/event";

const screens = [
  "1x1",
  "5x5",
  "10x10",
  "25x25",
  "50x50",
  "100x100",
  "200x200",
  "250x250",
  "500x500",
  "750x750",
  "1000x1000",
  "1248x720",
  "1366x768",
  "1920x1080",
  "2560x1440",
];

document.addEventListener("contextmenu", (e) => {
  e.preventDefault();
});

const appWindow = getCurrentWindow();

await appWindow.onCloseRequested(async (event) => {
  event.preventDefault(); 
  await appWindow.hide();   
});

export default function App() {
  const [started, setStarted] = useState(false);
  const [position, setPosition] = useState([0, 0]);
  const [screen, setScreen] = useState([500, 500]);
  const [alwaysOnTop, setAlwaysOnTop] = useState(true);
  const [autoClose, setAutoClose] = useState(false);
  const [time, setTime] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const intervalRef = useRef<any>(null);
  const [canvas, setCanvas] = useState<WebviewWindow | null>(null);

  useEffect(() => {
    const initWindows = async () => {
      let canvasWin = await WebviewWindow.getByLabel("canvas");
      if (!canvasWin) {
        canvasWin = new WebviewWindow("canvas");
      }
      setCanvas(canvasWin);

      const pos = await appWindow.innerPosition();
      await appWindow.setAlwaysOnTop(alwaysOnTop);
      emit("position", { x: pos.x + 50, y: pos.y + 50 });
      emit("set-screen", { width: 500, height: 500 });
      emit("set-always-on-top", { alwaysOnTop });
    };

    initWindows();

    const unlistenResized = listen("canvas-resized", (event: any) => {
      setScreen([event.payload.width, event.payload.height]);
    });

    const unlistenMoved = listen("canvas-moved", (event: any) => {
      setPosition([event.payload.x, event.payload.y]);
    });

    const unlistenedAlwaysOnTop = listen("always-on-top", (event: any) => {
      appWindow.setAlwaysOnTop(event.payload.alwaysOnTop);
    });

    return () => {
      unlistenResized.then((f) => f());
      unlistenMoved.then((f) => f());
      unlistenedAlwaysOnTop.then((f) => f());
    };
  }, []);

  const toggleAlwaysOnTop = () => {
    const newValue = !alwaysOnTop;
    setAlwaysOnTop(newValue);
    appWindow.setAlwaysOnTop(newValue);

    emit("set-always-on-top", { alwaysOnTop: newValue });
  };

  useEffect(() => {
    if (started && autoClose) {
      intervalRef.current = setInterval(() => {
        setElapsed((prev) => {
          const newElapsed = prev + 1;

          if (time > 0 && newElapsed >= time) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
            invoke("quit");
          }

          return newElapsed;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    return () => {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    };
  }, [started, time, autoClose]);

  useEffect(() => {
    if (!started) {
      setElapsed(0);
    }
  }, [time]);

  useEffect(() => {
    if (elapsed >= time && autoClose) {
      setElapsed(0);
      setAutoClose(false);
      setStarted(false);
      time > 0 && elapsed > 0 && invoke("quit");
    }
  }, [elapsed, time]);

  const pad = (n: number) => n.toString().padStart(2, "0");

  const handleStart = () => {
    emit("toggle-animation", { started: !started });
    setStarted(!started);

    canvas?.setFocus();
  };

  const handlePositionChange = (e: any) => {
    const value = e.target.value;
    const parts = value.split("x").map((v: string) => parseInt(v, 10));
    if (parts.length === 2 && parts.every((n: number) => !isNaN(n))) {
      setPosition(parts);
    }

    emit("position", { x: parts[0], y: parts[1] });
  };

  const handleScreenChange = (e: any) => {
    const value = e.target.value;
    const parts = value.split("x").map((v: string) => parseInt(v, 10));
    if (parts.length === 2 && parts.every((n: number) => !isNaN(n))) {
      setScreen(parts);
    }

    emit("set-screen", { width: parts[0], height: parts[1] });
  };

  return (
    <main className="App">
      <div className="window">
        <div className="content">
          <div className="top-text">
            <p className="info">
              In order to revive a dead pixel, cover it with the canvas window,
              click <b>Start Healing</b>, and let it run for a while. Do it
              every once in a while to keep your screen healthy!
            </p>
            <p className="support">
              If you like it, you can kindly support my work! 🙏 <br /> Help me
              create more tools and experiences. <br /> Visit{" "}
              <a
                href="https://github.com/ShresthaShome"
                target="_blank"
                rel="noreferrer"
              >
                https://github.com/ShresthaShome
              </a>
              .
            </p>
          </div>

          <div className="grid">
            <div className="panel center flash">
              <button className="start-btn" onClick={() => handleStart()}>
                {started ? "Stop" : "Start"} Healing
              </button>
            </div>

            <div className="panel">
              <h3>Healer Canvas:</h3>

              <div className="row">
                <label>Position:</label>
                <input
                  type="text"
                  value={`${position[0]}x${position[1]}`}
                  onChange={handlePositionChange}
                />
              </div>

              <div className="row">
                <label>Size:</label>
                <select
                  value={`${screen[0]}x${screen[1]}`}
                  onChange={handleScreenChange}
                >
                  {screens.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}

                  {!screens.includes(`${screen[0]}x${screen[1]}`) && (
                    <option value={`${screen[0]}x${screen[1]}`} hidden>
                      {screen[0]}x{screen[1]}
                    </option>
                  )}
                </select>
              </div>

              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={alwaysOnTop}
                  onChange={toggleAlwaysOnTop}
                />
                Always On Top
              </label>
            </div>

            <div className="panel timer">
              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={autoClose}
                  onChange={(e) => setAutoClose(e.target.checked)}
                />
                Automatically close after:
              </label>

              <TimeSpinner timer={setTime} />

              <div className="elapsed">
                Elapsed:{" "}
                <label className="elapsed-time">{`${pad(Math.floor(elapsed / 3600))}:${pad(Math.floor(elapsed / 60) % 60)}:${pad(elapsed % 60)}`}</label>
              </div>

              <div className="remaining">
                Remaining:{" "}
                <label className="remaining-time">{`${pad(Math.floor((time - elapsed) / 3600))}:${pad(Math.floor((time - elapsed) / 60) % 60)}:${pad((time - elapsed) % 60)}`}</label>
              </div>
            </div>
          </div>

          <div className="footer">
            <button onClick={() => appWindow?.hide()}>Close Settings</button>
            <button onClick={() => invoke("quit")}>Close Screen Doctor</button>
          </div>
        </div>
      </div>
    </main>
  );
}
