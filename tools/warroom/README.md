# The war room
You in the big red chair, your two studios in the panels round you, on your own PC. It looks like a page from a comic, and everybody talks in balloons.

Designed in Subframe: https://app.subframe.com/036220df91f5, canvas "Studio tools".

**Start:** double-click `start.bat`. It opens in its own window (Microsoft Edge, because dictation works there). Close the black window to shut it.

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
- **A private word** goes only to the one that you said it to. It is never put in front of the others, not even later, and it is never saved. When you close the war room it is gone.
- **On the screen** a balloon shows only while you are in the talk that it belongs to. Turn to somebody else and it is gone, and so is the voice. If somebody answers in private while you are elsewhere, his name says NEW and nothing more.
- **A private file** goes only to the same one, and it never touches the disk: text goes into the question, pictures and PDFs go down the same pipe as the words. Codex's program can only open pictures from the disk, so his people do not take private pictures. The room says so and sends nothing. Show it to the table, or to one of Claude's people.
- **A file for the table** lies on the disk while they read it (pictures only), and is deleted when they have answered.
- **Dictation** in Edge is done by Microsoft: your voice goes to them to be turned into words. Windows key + H does the same. Type if that is not all right.
- What you say goes to Anthropic (the orange names) or OpenAI (the blue ones), as in their own apps.
- **The limit:** all of this runs under your own Windows account. Codex is asked not to look outside the project, but its sandbox stops it from writing, not from reading.

**Change the people:** `seats.json`. A new face: put `name.webp` and, with an open mouth, `name_talk.webp` into `faces/` (about 600 x 760). Without a picture he gets his first letter. The faces are our own, made with Subframe's picture maker. The lettering is Dosis, under the SIL Open Font License. **Settings:** `warroom.config.json`, for example `{"minutes":6,"browser":"default"}`.

**Testing:** from the repository root, run `node tools/warroom/test-floor.js`. For the Edge check run `node tools/warroom/test-view.cjs` with playwright-core installed. Both use stand-ins. On Windows the two real programs answered once each on main before this change. The new streaming flags, microphone and image interpretation have not been tested with paid providers.
