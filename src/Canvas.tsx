import { WebviewWindow } from "@tauri-apps/api/webviewWindow";
import {
  getCurrentWindow,
  LogicalSize,
  PhysicalPosition,
} from "@tauri-apps/api/window";
import { useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import "./Canvas.css";
import { emit, listen } from "@tauri-apps/api/event";

declare global {
  interface Window {
    startPixelAnimation: () => void;
    stopPixelAnimation: () => void;
  }
}

const win = getCurrentWindow();

function CanvasWindow() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const runningRef = useRef(false);

  useEffect(() => {
    let isLooping = false;
    let lastTime = 0;
    let controller = 0;

    document.body.style.margin = "0";
    document.body.style.borderRadius = "0";

    const reset = {
      margin: "0",
      padding: "0",
      borderRadius: "0",
      outline: "none",
    };

    Object.assign(document.documentElement.style, reset);
    Object.assign(document.body.style, reset);

    const unlistenTop = listen("set-always-on-top", (event: any) => {
      win.setAlwaysOnTop(event.payload.alwaysOnTop);
      emit("always-on-top", { alwaysOnTop: event.payload.alwaysOnTop });
    });

    const unlistenPosition = listen("position", (event: any) => {
      const { x, y } = event.payload;
      win.setPosition(new PhysicalPosition(x, y));
    });

    const unlistenScreen = listen("set-screen", async (event: any) => {
      const { width, height } = event.payload;
      await win.setSize(new LogicalSize(width, height));

      async function emitSize() {
        emit("canvas-resized", {
          width,
          height,
        });
      }

      emitSize();
    });

    const unlistenAnim = listen("toggle-animation", (event: any) => {
      const shouldRun = !!event.payload?.started;
      runningRef.current = shouldRun;

      if (shouldRun && !isLooping) {
        lastTime = 0;
        requestAnimationFrame(loop);
      }
    });

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    function preventContextMenu(e: MouseEvent) {
      e.preventDefault();
    }

    document.addEventListener("contextmenu", preventContextMenu);

    const handler = (e: MouseEvent) => {
      e.preventDefault();
      const openSettings = async () => {
        const window = await WebviewWindow.getByLabel("main").catch(() => null);

        if (window) {
          window.show();
          window.setFocus();
        } else {
          new WebviewWindow("main");
        }
      };

      openSettings();
    };

    canvas.addEventListener("contextmenu", handler);

    async function resizeCanvas() {
      if (!canvas) return;

      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);

      canvas.style.width = window.innerWidth + "px";
      canvas.style.height = window.innerHeight + "px";

      randomizePixels();

      emit("canvas-resized", {
        width: window.innerWidth,
        height: window.innerHeight,
      });
    }

    window.addEventListener("resize", resizeCanvas);

    const unlistenMoved = win.onMoved(({ payload: position }) => {
      emit("canvas-moved", { x: position.x, y: position.y });
    });

    function randomizePixels() {
      if (!ctx || !canvas) return;
      const imageData = ctx.createImageData(canvas.width, canvas.height);
      const data = imageData.data;

      if (controller <= 40) {
        for (let i = 0; i < data.length; i += 4) {
          data[i] = Math.random() * 255;
          data[i + 1] = Math.random() * 255;
          data[i + 2] = Math.random() * 255;
          data[i + 3] = 255;
        }
      } else {
        for (let i = 0; i < data.length; i += 4) {
          data[i] = Math.random() < 0.5 ? 0 : 255;
          data[i + 1] = Math.random() < 0.5 ? 0 : 255;
          data[i + 2] = Math.random() < 0.5 ? 0 : 255;
          data[i + 3] = 255;
        }
      }

      controller = (controller + 1) % 80;

      ctx.putImageData(imageData, 0, 0);
    }

    function loop(time: number) {
      if (!runningRef.current) {
        isLooping = false;
        return;
      }

      if (time - lastTime >= 75) {
        lastTime = time;
        randomizePixels();
      }

      isLooping = true;
      requestAnimationFrame(loop);
    }

    resizeCanvas();

    return () => {
      document.removeEventListener("contextmenu", preventContextMenu);
      canvas.removeEventListener("contextmenu", handler);
      window.removeEventListener("resize", resizeCanvas);
      unlistenTop.then((f) => f());
      unlistenScreen.then((f) => f());
      unlistenAnim.then((f) => f());
      unlistenPosition.then((f) => f());
      unlistenMoved.then((f) => f());
      runningRef.current = false;
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      id="canvas"
      data-tauri-drag-region
      style={{
        display: "block",
        width: "100vw",
        height: "100vh",
        cursor: "move",
        margin: 0,
        padding: 0,
        borderRadius: 0,
        outline: 0,
        boxShadow: "none",
      }}
    />
  );
}

const root = createRoot(document.getElementById("root")!);
root.render(<CanvasWindow />);
