[中文](SECURITY.md) | English

# Security

- This game collects no user data: saves are stored only in a local SQLite file (`./data/game.db`) on the machine running it, and no game data is sent anywhere.
- AI companion API keys are stored only in the player's browser localStorage. The server forwards a key to the player-selected provider per request and never persists or logs it. Do not publicly share browser profiles that contain your key.
- Local models (Ollama / LM Studio) are called directly from the browser to the player's own machine; no key passes through the server.
- Please report security issues via GitHub Issues; for sensitive details, contact the repository owner through their GitHub profile before disclosing.
