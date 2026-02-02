# Screen Doctor 🟩🟥🟦 - v1.0.0

<img src="./logo.png" width="256" alt="Screen Doctor Logo" style="display: block; margin: auto; margin-bottom: 30px;" />

Screen Doctor is a desktop application built with **Tauri + React** to help revive dead or stuck pixels on LCD/LED screens. This app is also intended to exercise and make sure no more dead pixels and lines happen in future. The app creates a customizable flashing pixel canvas that stimulates unresponsive screen pixels safely and efficiently.

---

## Features

- 🖥 **Resizable Flashing Canvas:** Adjust the size of the pixel-flashing area to cover any part of your screen.
- 🎨 **Random Pixel Colors:** Pixels change color rapidly for effective dead/stuck pixel revival.
- ⬆️ **Always On Top:** Keep the canvas or settings window above all other windows.
- 🛠 **Settings Window:** Control canvas size, position, flashing intervals, and toggles like auto-close and always-on-top.
- ⏱ **Timer & Auto-Close:** Automatically stop the flashing after a defined duration.
- 🖱 **Context Menu Trigger:** Right-click on the canvas to open settings even when hidden.
- 📏 **Customizable Position & Size:** Set exact coordinates and dimensions for the canvas.

---

## Release

### For Users

Download the latest executable file for your operating system from the [Releases](https://github.com/ShresthaShome/screen-doctor/releases) page.

---

## Installation

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended)
- [Rust](https://www.rust-lang.org/tools/install)
- [Tauri CLI](https://tauri.app/start/create-project/)

### Setup

```bash
# Clone the repo
git clone https://github.com/ShresthaShome/screen-doctor.git
cd screen-doctor

# Install dependencies
npm install

# Run in development mode
npm run tauri dev
```

### Build

```bash
# Build production binaries for your OS
npm run tauri build
```

---

## Usage

1. Launch the app. The **Settings window** will appear first.
2. Configure **canvas size**, **position**, and **always-on-top** settings.
3. Click **Start Healing** to begin pixel stimulation.
4. Right-click on the canvas anytime to reopen the Settings window.
5. Optionally, set **auto-close** timer to stop the app automatically.

---

## Contributing

Contributions are welcome! Whether it’s bug fixes, UI improvements, or feature suggestions:

1. Fork the repository
2. Create a branch (`git checkout -b feature-name`)
3. Commit your changes (`git commit -m "Add feature"`)
4. Push to the branch (`git push origin feature-name`)
5. Open a Pull Request

---

## License

Screen Doctor is an open source individual project. Your contributions are welcome.

---

## Support / Funding

If you like Screen Doctor, consider supporting development.

- Feedback, stars ⭐, and contributions are always welcome!
