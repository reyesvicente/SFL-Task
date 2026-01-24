# Lo-Fi Focus Vibe 🎧✨

> A "vibecoded" productivity app specifically designed to help you enter a flow state through aesthetics and sound.

![Lo-Fi Focus Vibe Preview](https://github.com/reyesvicente/SFL-Task/blob/main/client/public/image.png)

## 🌊 Overview

**Lo-Fi Focus Vibe** moves away from sterile productivity tools. It combines a Pomodoro-style focus timer with a custom ambient sound mixer and a "glassmorphism" UI to create a deep, relaxing visual experience.

Built for the **SFL Candidate Assessment Task**.

## ✨ Features

- **Focus Timer**: Visual SVG-based countdown ring (25m Focus / 5m Break).
- **Ambient Sound Mixer**:
    - 🌧️ **Rain**: Self-hosted loop.
    - ☕ **Cafe**: Self-hosted ambience.
    - 🟤 **Brown Noise**: Synthesized via Web Audio API for deep focus.
- **User Accounts**: Optional Login/Register to track your personal focus stats over time.
- **Session Goals**: A simple task list (User-linked) to track what you're working on.
- **Completion Alarm**: A gentle beep notifies you when your session ends.
- **Global Focus**: A simulated counter showing the community's total focus time.

## 🛠️ Tech Stack

- **Frontend**: React (Vite)
- **Backend**: Node.js (Express)
- **Styling**: Standard CSS (Glassmorphism, Animations, Variables)
- **Assets**: Self-hosted audio & Web Audio API

## 🚀 Getting Started

### Prerequisites

- Node.js (v16+)
- npm

### Installation

1.  Clone the repository:
    ```bash
    git clone https://github.com/reyesvicente/SFL-Task.git
    cd SFL-Task
    ```

2.  Install dependencies for both root and client:
    ```bash
    npm run install-all
    ```

3.  Run the application (Development Mode):
    ```bash
    npm run dev
    ```
    - Frontend: `http://localhost:5173`
    - Backend: `http://localhost:3001`

### Deployment

To build for production:

```bash
npm run build
npm start
```

## 📄 Documentation

For detailed submission requirements, prompting strategy, and design philosophy, please see [DOCUMENTATION.md](./DOCUMENTATION.md).

## 📄 License

ISC
