# The war room
You, Claude and Codex in one conversation, on your own PC.

**Start:** double-click `start.bat`. A page opens in your browser. Close the black window to shut it.

**You need** Node, Claude Code (`claude`) and Codex (`codex`), both signed in. Try each one once in PowerShell first. `npm install -g @openai/codex` installs Codex.

**How it goes:** you write, both answer at the same time without having seen the other's answer. Then they talk to each other for as many rounds as you picked. Lines that begin with DECISION go into the list on the right.

**What it cannot do:** nobody can change a file in here. Claude has only its reading tools, Codex runs in its read-only sandbox. The work itself happens in their own apps.

**What it costs:** every answer counts towards your Claude or ChatGPT plan. Two rounds are six answers. Eight rounds are the most.

**Safe:** the page only answers this PC, needs a key that changes at every start, and never sees a password. The conversation is kept in `room.json` in this folder, which is not sent to GitHub.

**Settings:** `warroom.config.json`, if you want it: `{"minutes":6,"claude":{"cmd":"claude"},"codex":{"cmd":"codex"}}`
