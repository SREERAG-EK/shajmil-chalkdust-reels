# Writing the narration script

The script is spoken by one narrator (usually first person, "I") and read by a TTS voice or the user. Write it the way people talk in that language and region, not in textbook style. For Malayalam, that means spoken forms (`പോവും`, `ഉള്ളോ`, `ആയിരുന്നു` → `ആയിരുന്നില്ല`), English loanwords as people say them (`ആർസി കാർ`, `പ്ലസ് ടു`), and the user's own dialect words when they use them.

## Reading Manglish and English input

Users type fast and loose, for example: "ann neik 10 vayas, vaiikunneram ground il kalikan povum, valyaettanmar footbal kalikum". Read it aloud in your head; Manglish spelling is phonetic and inconsistent (`njn`/`njan`, `aayirunnu`/`arnu`, `endha`/`enth`). Common shorthand: `njn` = ഞാൻ, `nte`/`ende` = എന്റെ, `ann` = അന്ന്, `ipo` = ഇപ്പോ, `vtl` = വീട്ടിൽ, `achan`/`amma` stay, `chettan` = ചേട്ടൻ, `pinne` = പിന്നെ, `appo` = അപ്പോ, `kure` = കുറേ.

Example: "ann njn 5th il aayirunnu, 5 roopa kayyil undayirunnu, boomer vangi" becomes

```
അന്ന് ഞാൻ അഞ്ചാം ക്ലാസിലാണ്.
ഒരു ദിവസം എന്റെ കയ്യിൽ അഞ്ച് രൂപ.
നേരെ പെട്ടിക്കടയിലേക്ക്... അഞ്ച് ബൂമർ!
```

If one word could mean two things (`annan`: squirrel or elder brother?), pick the likelier one from context and say in a bullet which you picked. For English input, write as a Malayali would tell it, not a translation: "I was scared of my father" → `ചെറുപ്പത്തിൽ അച്ഛനെ എനിക്ക് പേടിയായിരുന്നു.`

## Shape that works

1. **Hook (1–2 lines)**: a moment, not an intro. "Today my son was crying for an RC car." / "March 31." / "My achan… never got excited about anything."
2. **Set-up (3–6 lines)**: who, age, place. Concrete nouns: the 5-rupee coin, the soda-bottle cap, the old umbrella.
3. **The run of memories (8–20 lines)**: short lines, one image each, often in threes ("sometimes a sword… sometimes a gun… sometimes a knife").
4. **The turn (2–4 lines)**: "But…" / "Only now I understand…" / "People say…". This is where the feeling flips.
5. **Quiet ending (2–4 lines)**: slow, warm, sometimes left unfinished ("all five of us, one more time…"). Don't add a moral or a summary line after the ending; users cut those.

Funny stories end on a punchline from another character (achan's "it'll come out when you poop"). Emotional ones end on a wish, a realisation, or a callback to the opening.

## Line rules

- One breath per line, 2–10 words. Each line becomes one caption and roughly one shot.
- Use `...` where the narrator should pause. TTS honours it, and it creates the phrase gaps the timing tool reads.
- Put spoken dialogue in double quotes on its own line; it renders as yellow dialogue captions.
- Don't stack two ideas in one line; split them.
- Keep numbers as words when they are spoken ("അഞ്ച് രൂപ").

## Length

| Kind | Lines | Voice length |
|---|---|---|
| short funny | 18–25 | 40–60 s |
| medium | 25–32 | 55–75 s |
| emotional / life-span | 40–55 | 85–105 s |

When the user says "too short", add scenes, not words per line. When they say "remove X", delete just that and show the full script again.

## Adding "proper" emotion when asked

Users often send a raw memory dump and ask to "make it emotional / put it in order". Then:

- Put events in time order (childhood → teen → now) and give each stage 3–6 lines.
- Add 2–3 small invented but plausible details that show the feeling: watching the neighbour siblings fight "through the window bars", standing at the gate "till the bus disappears", "pretending to sleep" when achan lay down beside him.
- Keep the user's own key lines and phrases almost word for word; those are the heart.
- Gender and age from the user's brief (an only daughter at 26, a son, a father in Dubai). Re-check pronouns and verb forms.

## Deliver

- A code block with only the voice text (no headings inside), ready to paste into ElevenLabs.
- The end title line: native / English / short subtitle.
- 2–4 bullets: what you added, where to pause, any word you guessed (ask once: "I read *annan* as squirrel. Tell me if you meant something else").
- Save to `script-<name>.md` next to the reel folders.
