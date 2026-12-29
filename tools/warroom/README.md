# The boardroom
You at the head of the table, your two studios round it, on your own PC.

**Start:** double-click `start.bat`. It opens in its own window (Microsoft Edge, because dictation works there). Close the black window to shut it.

**You need** Node, Claude Code (`claude`) and Codex (`codex`), both signed in.

| What | How |
|---|---|
| Talk to the whole table | Type or press the microphone, then the red button |
| A private word | Click somebody. Click him again, or press Escape, to come back to the table |
| Show an example | Drop a picture, a clip, a PDF or a text file on somebody's desk, or anywhere for the table |
| Interrupt | Say something new. Everybody stops and listens. `Stop them` only stops them |
| Task cards | Click the card on a desk: change the job, tell them now, send them out or ask them in |
| Hear them | Tick `Read answers out loud` |

**A clip** becomes a sheet of twelve pictures with the time on each. That happens in your browser. They cannot hear it or see it move.

**Cost:** every answer counts towards your Claude or ChatGPT plan. The number beside the rounds says how many answers it can be. Two people are at the table at the start, the other four sleep until you ask them in.

**What nobody can do in here:** change a file. Claude has only its reading tools, Codex runs in its read-only sandbox. The work happens in their own apps: `Decided`, then `Copy the last ones`, and paste it there.

## Who hears what
- **The table** is heard by everybody at it, and saved in `%LOCALAPPDATA%\SlopcomWarRoom`, outside the project.
- **A private word** goes only to the one that you said it to. It is never put in front of the others, not even later, and it is never saved. When you close the boardroom it is gone.
- **A private file** goes only to the same one. Text goes straight into the question. A picture has to lie on the disk for a moment, so that the program can open it: nobody else is running then, and it is deleted when he has answered.
- **Dictation** in Edge is done by Microsoft: your voice goes to them to be turned into words. Windows key + H does the same. Type if that is not all right.
- What you say goes to Anthropic (the orange names) or OpenAI (the blue ones), as in their own apps.
- **The limit:** all of this runs under your own Windows account. Codex is asked not to look outside the project, but its sandbox stops it from writing, not from reading.

**Change the people:** `seats.json`. **Settings:** `warroom.config.json`, for example `{"minutes":6,"browser":"default"}`.

**Tested with stand-in programs on Linux:** a different dummy secret and file for each of four seats, 33 questions, no leak in any question, nothing on the disk afterwards. **Not tested:** on Windows, with a real microphone, and with real pictures handed to the two real programs.
