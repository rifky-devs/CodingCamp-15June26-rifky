# To-Do List Life Dashboard 🌟

A clean, modern, and minimal dashboard designed as a beginner-friendly project for the **Coding Camp Assignment**. 

This application uses a premium **glassmorphic design system** with a soft, animated gradient background, smooth transitions, and custom SVG icons. It is built strictly with raw, native web components—allowing it to run instantly in any web browser without needing compilation or a local server.

---

## 📁 Project Structure

The project conforms strictly to the specified assignment directory structure:
```text
CodingCamp-18June26/
├── index.html         # Main semantic markup and DOM layout
├── css/
│   └── style.css      # Core styles, CSS variables, dark/light themes, animations
├── js/
│   └── script.js      # App logic, Local Storage handling, timer, and to-do modules
└── README.md          # Project instructions and checklist (this file)
```

---

## ⚡ How to Run the Project

Since this project uses only vanilla frontend files, running it is extremely simple:

1. **Direct Browser Execution**:
   - Double-click `index.html` or drag-and-drop the file directly into any web browser (Google Chrome, Microsoft Edge, Mozilla Firefox, Apple Safari, etc.).
   
2. **Local Live Server (Optional)**:
   - If you are using VS Code, you can right-click `index.html` and select **"Open with Live Server"** to run it on a local development address (e.g., `http://127.0.0.1:5500`).

---

## 🎯 Assignment Checklist & Fulfillments

All assignment specifications and challenges have been fully implemented. Here is how they map to the project code:

### 1. Main Features

#### 🕒 A. Greeting & Clock Section
* **Real-time Clock**: Displays current time formatted as `HH:MM:SS`, updating every single second using a tick loop.
* **Local Date**: Displays the calendar date formatted cleanly (e.g. *"Thursday, June 18, 2026"*).
* **Smart Greeting**: Calculates the hour using the browser's local time:
  * `05:00 - 11:59` → **Good Morning**
  * `12:00 - 16:59` → **Good Afternoon**
  * `17:00 - 04:59` → **Good Evening**
* **Custom Name Input**: Persists the user's name in `localStorage`. Uses an inline-editable text component (`contenteditable`) so the user can edit it by simply clicking on their name, with no popup modals needed.

#### ⏱️ B. Focus Timer
* **Pomodoro-style Countdown**: A 25-minute focus clock displays time in `MM:SS`.
* **Visual Progress Circle**: Uses an SVG circular stroke-dashoffset animation to represent elapsed focus time visually.
* **Controls**: Fully functional **Start**, **Pause** (Stop), and **Reset** buttons with active state triggers.
* **Synthesized Audio Alert**: Uses the browser's native **Web Audio API** to generate a premium double-beep alarm chime when the timer hits zero, eliminating the need to bundle heavy media assets.

#### 📝 C. To-Do List
* **Add Task**: Input field with an add button to append new tasks dynamically.
* **Inline Task Editing**: Clicking the edit icon makes the item inline-editable. Pressing **Enter** or clicking the save checkmark saves the modified description.
* **Completion Status**: Toggle task completion status with a custom-styled check box. Checking a task strikes through its text and reduces its opacity.
* **Delete Task**: Clicking the trash icon instantly removes the task from the list and storage.
* **Persistence**: Synchronizes state array changes (`tasks`) automatically with Local Storage.

#### 🔗 D. Quick Links Panel
* **Dynamic Grid Buttons**: Clicking any added website link card opens it instantly in a new tab (`_blank`).
* **Favicon Auto-fetching**: Dynamically checks the URL host and grabs the corresponding high-resolution site favicon using Google's public favicon directory.
* **Protocol Auto-Prepend**: If the user inputs a url like `google.com` or `github.com` without `http://` or `https://`, the script automatically prepends the secure protocol `https://` to prevent local routing errors.
* **Link Deletion**: Hovering over any link button reveals a delete marker to quickly remove that link card.

---

### 2. Challenges Included 🏆

* **Light / Dark Mode Toggle**:
  * Switches themes cleanly using custom CSS properties (`:root` vs `[data-theme="dark"]`).
  * Persists the user's preferred layout theme in Local Storage.
  * Uses CSS transition rules for background gradients and text colors.
* **Custom Name Integration**:
  * Inline editable span element directly in the header greeting sentence.
  * Handles input constraints (trims white space, blocks linebreaks, limits length to 20 characters to protect header layouts, and applies a fallback default of "Student").
* **Deduplication Check**:
  * Case-insensitive, trimmed lookup against current tasks before creation.
  * Triggering a duplicate task displays a beautiful, custom slide-in warning toast instead of standard browser popups.

---

## 🎨 Premium Visual Elements

* **Gradient Base**: Transitioning indigo-blue-purple backdrop coordinates.
* **Glassmorphic Panels**: Cards feature blur filters (`backdrop-filter: blur(12px)`) with translucent backgrounds and white borders to emulate frosted glass.
* **Micro-Animations**: Elevating cards slightly on hover (`translateY(-2px)`), scale transformations on round control toggle inputs, slide-in animations on tasks list items, and fade-in/fade-out transitions for warnings.
* **Adaptive Grid**: Adapts dynamically between desktop column grid and single-column mobile viewports.
