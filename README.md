# GitQuest ⚔️

An asynchronous web dashboard that hooks directly into the public GitHub Event API to gamify software development productivity. The application transforms real-world coding commits into character Experience Points (XP), level-ups, and currency structures.

## 🚀 Live Application Link
Track your developer adventure stats here: **[Insert your GitQuest GitHub Pages link here]**

---

## 🛠️ Key Architectural Features

### 1. Asynchronous Event Pipeline
The application uses the native JavaScript `Fetch API` to access public endpoint footprints in real-time. It streams the latest array matrices of user profile interactions, checks dates dynamically, and extracts unique execution payloads:

```javascript
// Asynchronous fetch structure matching endpoint event timelines
const response = await fetch(`https://api.github.com/users/${username}/events/public`);
