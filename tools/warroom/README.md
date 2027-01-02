# The war room
You in the big red chair, your two studios in the panels round you, on your own PC. It looks like a page from a comic, and everybody talks in balloons.

Designed in Subframe: https://app.subframe.com/036220df91f5, canvas "Studio tools".

**Start from the approved checkout.** In PowerShell, set the path once for this terminal session. Replace the example with your approved game folder.

```powershell
$env:SPLICE_ROOT = 'E:\Games\SW-audit45'
& "$env:SPLICE_ROOT\tools\warroom\start.bat"
```

Check the printed folder and Git revision. Enter the temporary owner code from the terminal into the Edge sign-in box. Keep the terminal private. Anyone with this code can access every conversation in this room. Restart the server to change the code. Never redirect startup output to a shared log. Older launchers in other folders do not enforce this check.

**You need** Node, Claude Code (`claude`) and Codex (`codex`), both signed in.

| What | How |
|---|---|
| Talk to the whole table | Type or press the microphone, then the red button |
| A private word | Click a face. Click it again, or press Escape, to come back to the table |
| Show an example | Drop a picture, a clip, a PDF or a text file on somebody's panel, or anywhere for the table |
| Interrupt | Say something new. Everybody stops and listens. `Order!` stops the floor without another answer |
| Jobs | Click the name under a face: change the job, tell them now, send them out or ask them in |
| Hear them | Tick `Read answers out loud` |

**A clip** becomes a sheet of twelve pictures with the time on each. That happens in your browser. They cannot hear it or see it move.

## Two studio teams

The CEO sits between Claude and Codex. Below them are four Creative seats and four Engineering seats. **+ Seat** invites someone without calling a program. Click a name to change the job or remove a seat. Click a face for a private word. **Everybody!** returns to the public table without sending a saved draft.

Type a public topic and press **Watch both** for a three-answer exchange (Claude, Codex, Claude). Both leads must be seated. The public script updates as words arrive. Each program reads completed public turns and recent public floor actions when called. Neither watches the desktop or receives a private transcript. **Order!** can stop the exchange.

## Live floor preview

Open [the control design](https://app.subframe.com/036220df91f5/canvas/95744ca0-8b03-4bee-a4f5-e3bc52f9a9ea/edit?componentId=a69769ea-0316-4fbb-95a2-56ae4df31ba6). Claude and Codex start seated. Zero rounds gives the table one pass, one speaker at a time. Each additional round allows another pass. A private word or **You, speak** calls just one person. **Order!** cancels without asking another question.

Claude's text appears as the program emits it. Codex shows completed assistant messages from its JSON event stream. The room never simulates typing or shows tool calls. In-progress text lives only in memory and only the selected conversation receives it. The script keeps the whole reply while a long balloon shows the latest words.

The person addressed gets first refusal. Otherwise the chair favours people who have not spoken, then the opposite bench. A speaker can include `REPLY: name` for someone challenged or `FLOOR: short reason` for another turn. Requests break ties without buying a separate answer from each listener. If everyone passes, the exchange ends.

**Cost:** 12 answers per server session shared across the table, private talks and manual calls. A launch counts even if stopped or unsuccessful. Reloading a tab does not refill the budget. At the limit the Boss can explicitly grant another 12. These are calls, not token counts or a provider quota. No voting or heckling in this preview.

**What nobody can do in here:** change a file. Claude has only its reading tools, Codex runs in its read-only sandbox. The work happens in their own apps: `Decided`, then `Copy the last ones`, and paste it there.

## Who hears what
- **The table** is heard by everybody at it, and saved in `%LOCALAPPDATA%\SlopcomWarRoom`, outside the project.
- **Private words** stay in the room process and go to the selected seat. The server excludes private conversations from room.json. The owner has access to all seats.
- **On the screen** a balloon shows only while you are in the talk that it belongs to. Turn to somebody else and it is gone, and so is the voice. If somebody answers in private while you are elsewhere, his name says NEW and nothing more.
- **Private files** go through memory. Private images and PDFs use Claude's input stream. Codex seats reject private images and PDFs. Switching conversations or forgetting one revokes the browser's preview URLs.
- **Public files** can use temporary disk storage for images and Claude PDFs. The server removes the temporary folder when the call finishes.
- **Dictation** in Edge is done by Microsoft: your voice goes to them to be turned into words. Windows key + H does the same. Type if that is not all right.
- What you say goes to Anthropic (the orange names) or OpenAI (the blue ones), as in their own apps.
- **The limit:** all of this runs under your own Windows account. Codex is asked not to look outside the project, but its sandbox stops it from writing, not from reading.

**Change the people:** `seats.json`. A new face: put `name.webp` and, with an open mouth, `name_talk.webp` into `faces/` (about 600 x 760). Without a picture he gets his first letter. The faces are our own, made with Subframe's picture maker. The lettering is Dosis, under the SIL Open Font License. **Settings:** `warroom.config.json`, for example `{"minutes":6,"browser":"default"}`.

**Response settings.** Claude uses its CLI default unless the configuration specifies an effort of `low`, `medium` or `high`. Custom engine commands and argument overrides are rejected. Split messages longer than 12,000 characters and text files longer than 60,000 characters before sending. The combined text file limit is 120,000 characters. The room reports incomplete or malformed streams as errors.

**Checks.** Run from the pinned checkout with Node, Edge and playwright-core available.

- `node --test tools/warroom/audit.test.js` tests policies and stream handling.
- `node tools/warroom/test-floor.js` uses simulated provider processes. `node tools/warroom/test-view.cjs` uses simulated server responses.
- `node tools/warroom/session.test.cjs` runs a temporary local server and Edge with isolated data.
- `node tools/warroom/verify-live.cjs` checks installed CLI versions, supported flags and authentication. It sends no model prompts.

**Game regression.** Set `QA_BROWSER=msedge` to run on Edge. Set `QA_LEGACY` to the parent folder of the five archives named in `tests/qa_all.py`, or provide the four original game folders in `tests/old`. Run `python tests/audit_gate.py` and `python tests/qa_all.py`. Missing required checks, browser failures and skipped sections return nonzero. The game runner skips film playback to advance through the endings.
