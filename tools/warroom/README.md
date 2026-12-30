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
| Interrupt | Say something new. Everybody stops and listens. `Stop them` only stops them |
| Jobs | Click the name under a face: change the job, tell them now, send them out or ask them in |
| Hear them | Tick `Read answers out loud` |

**A clip** becomes a sheet of twelve pictures with the time on each. That happens in your browser. They cannot hear it or see it move.

**Cost:** every answer counts towards your Claude or ChatGPT plan. The number beside the rounds says how many answers it can be. Two people are at the table at the start, the other four sleep until you ask them in.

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

**Tested with stand-in programs on Linux:** a different dummy secret and file for each of four seats, 34 questions, no leak in any question, no private balloon on the screen after turning away, no new file on the disk during a private talk. The real `claude` program takes the private picture in this form, but it was not signed in on the test machine, so nobody has seen it answer one. **Not tested:** on Windows, with a real microphone, and with real answers about pictures.
