# Orb website

A single-page scroll story built from the Orb brochure. Plain HTML/CSS/JS with no build step; the only outside file is the Flaticon UIcons icon font (see Icons).

## Run it locally

Open `index.html` through a local server, because the fonts won't load from a plain `file://` page:

```bash
cd "Orb Website" && python3 -m http.server 8765
```

Then visit http://localhost:8765.

## Deploy

Upload the whole folder (`index.html`, `styles.css`, `main.js`, `assets/`, `fonts/`) to any static host, such as Netlify, Vercel, GitHub Pages or S3.

## Icons

All interface icons are Flaticon **UIcons, Solid Rounded** (filled, matching the reference icons you sent) (the WhatsApp mark comes from UIcons Brands), loaded from Flaticon's CDN in the `<head>` of `index.html`. `ICONS` at the top of `main.js` maps each name the site uses to a glyph class, for example `meal: 'fi-sr-salad'`; to swap an icon, change its class there (browse names at flaticon.com/uicons). Each glyph sits in a 1em box (`.fi.i` in `styles.css`) and grows to fill whatever size the box is given. The free UIcons licence asks for credit, which is the small "Icons: UIcons by Flaticon" line in the footer. The site now needs an internet connection for icons; to make it fully offline, download the two UIcons packages and point the two links at local copies.

## Scrolling

On desktop with a mouse or trackpad, the wheel eases the page along (about 0.1 s to settle) instead of jumping; the code is at the top of `main.js` (`SMOOTH_MS` sets the softness, `WHEEL` the distance per notch). Keyboard, scrollbar and jump links work as normal, and touch screens and reduced-motion settings use native scrolling. In How it works, Assess is not pinned (it plays like a video and you scroll past it normally); the pinned story after it gives Log, Adapt and Train 1.4 units of scroll each (`data-w`) and Follow-up 2.4, across a 780vh story.

## Layout

Everything sits on one shared content edge: a centred column up to 1120px wide (`--maxw`), never closer to the screen sides than about 7% (`--gut`, 20–120px). The side padding `--edge` puts the nav logo and button, every section, the pinned Meet panels and each How it works step on the same left and right lines. At 1440px wide that is 160px from each side; at 1920px, 400px.

## Navigation

The nav follows skydive.com's pattern:
- **Background:** transparent over the hero.
- **Layout:** the logo on the left, the section links in a frosted-glass capsule in the middle (a highlight slides to the current section), and a solid "Get started" pill on the right.
- **On scroll:** it tightens up after the hero. The bar behind the row stays fully transparent (no black or white background); only the rounded glass capsule around the links remains, with its sliding highlight on the active section. It also takes its tone from the section underneath (each section has `data-nav="dark"` or `"light"`): over dark sections it uses the white logo (`assets/nav-logo-light.webp`), light glass and a white button; over light sections it uses the full-colour "orb powered by Cureocity" logo (`assets/nav-logo-dark.webp`), white glass and a dark button.

## Phone screens

Both demo phones (Say it, Adapt) use the Orb app look taken from the Orb Intelligence chat screen: an "orb Intelligence" header with a back button (`assets/orb-word.webp`), a warm off-white screen fading to coral pink at the bottom, white Orb cards, grey user bubbles, crimson "working" notes with a grey line under them, and black buttons. The colours are set on `.lv-phone` as `--ap-*` variables.

## Sections

1. **Hero:** a full-bleed photo of a man holding his phone over the blue gradient. A live conversation with Orb rises out of the phone: a voice note, "Lunch logged", "Only 15 min tonight", Orb's reply and a check-in. The phone lights up as each message leaves it, and Orb's replies show typing dots first. On desktop the scene moves slightly with the mouse and a soft light follows the cursor. Hovering a message pauses the conversation, and scrolling eases the photo down while the messages and headline lift away. On phones the messages stack above the phone.
   - **Get Orb strip:** right under the hero, one centred line on the dark background: the App Store and Google Play badges and a "Talk to Orb on WhatsApp" button. The links are `#` placeholders, the same as in Close.
2. **Meet Orb:** a pinned split scene.
   - **Left panel:** the workout photo (`assets/meet-train.webp`, a man in a low lunge; the plain wall was extended to the left and top), zoomed in on him. Along the bottom, a white pill reads the paragraph back one piece at a time ("Connects your assessment", "Then it logs", "Across the app and WhatsApp"). Under it, a fine ruler of ticks (a tall tick for each of the eight items, small ones between) slides sideways; the tick in the middle, in blue, is the active item.
   - **Scrolling:** steps through all eight items. The ruler slides to the next tall tick, the pill's line rolls over, a highlight slides to the matching row, and the photo pushes in slowly.
   - **Controls:** click a row, a tall tick, the arrows or the pill's arrow to jump.
   - **On phones:** the scene isn't pinned. The headline comes first, then the photo and ruler (which steps on by itself), then the list.
3. **Memory ("Orb remembers everything."):** a woman (`assets/mem-woman.webp`) at the centre, over the blue gradient (`assets/mem-grad.webp`) with a glass dome (`assets/mem-dome.webp`) and thin rings behind her. Ten chips circle her on the ring, all icons: eight white ones for things Orb remembers (goal, sleep, food, knee, work shift, water, heart rate, progress) and two blue ones for the people it works with (a doctor and a coach). They pop in one by one when the section appears, then drift round, slightly faster as you scroll, fading out just before they reach her head and back in on the other side. As each chip comes round the left or right side of the ring, a message pill pops out beside it. Hover or tap a chip to hold it and read its pill. On phones, one pill shows at a time, above her head.
4. **How it works:** a centred heading, then a pinned story. As you scroll, it plays Assess → Log → Adapt → Train → Follow-up. Each step has its number, title and scene; there is no progress rail.
   - **Assess (a player, above the pinned story):** the copy on the left ("Set your goal and a starting point."), then a "Step 1 of 3" caption whose title and line crossfade as the steps change, with previous, pause and next buttons. On the right, three thin progress bars (Movement test, Your plans, Train) sit above the card and fill as each step plays; when one finishes, the next starts, and after Train it goes back to the start. It only plays while the card is on screen. Click a bar to jump to it.
     1. **Start with Movement Test:** the white-background clip plays with a live skeleton tracked on his joints. It shows a knee-angle readout and a Squat → Lunge → Mountain climber checklist on the open left side.
     2. **Get your workout and meal plan:** an iPhone (orange, the same frame as the brochure mockups) plays the real app flow, one screen at a time, over 16 seconds (`GEN_DUR` in `main.js`). Each new screen fades in over the last, and after a short hold on the meal plan the phone dips out and Train begins:
        - Fitness Summary, marked "Assessment complete".
        - The first-week questions: focus, equipment, days.
        - "Making room for your goals", while "Orb is building your plan". Orb pulses inside the screen and its glow swells behind the phone.
        - The AI Workout Plan, which scrolls.
        - Then the AI meal plan, on the same phone, which also scrolls.
     3. **Train with your plan:** the home dumbbell-press clip with frosted-glass graphics in the style of the reference ad:
        - "Start workout" gets pressed.
        - A "Shoulder press" tag, with Reps and Time tiles. The reps come from tracking the clip (4.3s, 7.4s, 10.8s).
        - Orb's coaching line types itself out.
        - "Set complete".


     Assets:
     - Movement clip: `assets/assess-move.mp4` with `assets/assess-pose.json` (MediaPipe Pose, 288 frames).
     - Training clip: `assets/train-press.mp4`, a 1024×1248 crop of the source scaled to 720×878.
     - App screens: `assets/scr-*.webp`.
     - Empty iPhone frame: `assets/iphone-frame.webp`, cut from `Fitness Assessment.png`. Screens sit in `.as-scr` at the frame's screen opening. The Log and Adapt phones use the same frame (`.lv-dev` wraps each `.lv-phone`).
   - **Log:** a clean "Orb Live" phone. Its idle screen says "Start talking to log your day", with a line of greetings in English, Malayalam, Hindi and Tamil rolling sideways and fading at the edges, and a soft lavender glow at the bottom. It plays three demos by itself while it is on screen (the phone's own buttons still work if tapped):
     - **Mic:** a voice note in the next language → transcript → Orb asks "when did you have this?" → the visitor taps an answer → "Record updated".
     - **Camera:** the veg-bowl photo from the WhatsApp mockup → "Meal saved: veg bowl, about 600 kcal…" → "Lunch logged".
     - **Message:** a typed message → the same question.

   - **Adapt:** the phone stays in the same place on the right as you scroll on from "Say it"; only the screen and the text change, and the Adapt step plays inside it. Two demos alternate on their own: "A meeting came up" (Orb offers a 15-minute session or moving it to tomorrow) and "Why is my sleep low?" (the Orb Intelligence example: 7 health signals → late dinner and low recovery → a lighter workout, 2.5 L of water, dinner before 8:30 PM). There are no "Try it" hints or prompt buttons.
   - **Train:** an AI-trainer view over the living-room shoulder-press clip (`assets/train-box.mp4`, a portrait 3:4 crop of the 1664×1248 original at 720×960; the cards sit on the right, clear of his body), with its tracking in `assets/train-box.json` (MediaPipe Pose, 361 frames: body box, shoulder/elbow/wrist squares, target zone).
     - **Tracking:** corner brackets lock onto his body and square markers follow his shoulders, elbows and wrists.
     - **Reps:** a dashed target box above his head turns green when both dumbbells reach it ("Full extension"), and the rep card rolls 9 → 10 → 11 → 12 of 12 in time with the clip.
     - **Sets:** the Set 3 of 3 bar fills and turns green.
     - **Log:** "Shoulder press 3 × 12" then slides into Today's log with "Logged automatically".
     - **Up next:** "Leg extension, 4 sets" takes over the rep card.
     - **Timing:** the rep times (3.2s, 6.1s, 9.4s) come from the tracked pose.
   - **Follow-up:** a deck of four white cards on a warm coral field, with no phone. As you scroll, the front card lifts away and the next comes forward:
     1. **Feedback:** "How did today's workout feel?", an answer picked and a note typed.
     2. **Memory:** an "Updating your memory" spinner and progress bar, then the new line writes itself in and gets a "Saved" tick.
     3. **Next step:** Mon/Wed/Fri minutes count to the new length and turn green, and Shorter is pressed.
     4. **Expert:** "Connecting you with an expert…" with pulsing rings, then a green tick and "Expert connected · Shared with your consent".

     Visitors can tap Easy, Just right or Too long to change what Orb remembers and proposes, and tap a step on the left to jump. On phones it plays on its own.
5. **Noticed:** a full-bleed photo of a woman asleep (`assets/noticed-photo.webp`, from `hf_20261202_161124…png`). Her face stays clear: the heading, line and a small "Good morning" sleep card all sit in a right-hand column, with the copy at the top and the card at the bottom. The card shows last night's sleep bar with two wake-ups, Duration 6h 10m flagged "1 hr below usual", Usual 7h 10m and Orb's message. No animation. Below 900px wide, the photo sits on top and the copy and card follow underneath.
5b. **On WhatsApp ("Your coach is one message away."):** a short section after How it works, on white. Centred: the heading, one line, three small points (Daily check-ins, Log with a photo, Plans that move with you) and a "Chat with Orb on WhatsApp" button (`#` for now). Below, Apple-style, only the top of an iPhone shows, cut off by the section's bottom edge. Inside it a WhatsApp chat with Orb plays by itself while it is on screen: a morning plan, a lunch photo logged, a workout moved to 8 PM. Orb types first, and the newest message always lands just above the cut. It holds, fades and starts again. The order and timing are in `SEQ` in `main.js`.
5c. **Health apps (`#apps`) ("You can now connect Orb with your favourite health apps."):** after Noticed, a slow endless row of app pills that pauses on hover: FreeStyle Libre, Abbott, DDRC Agilus, Health Connect, Oura, WHOOP, Apple Health, Samsung Health. Logos load from `assets/logos/` (`libre`, `abbott`, `ddrc`, `health-connect`, `oura`, `whoop`, `apple-health`, `samsung-health`, all `.webp`); until a file is there, its initials show. Only `apple-health.webp` is in place so far.
6. **Doctors ("Built by doctors. Clinically validated."):** the claim on the left with three points under it (Clinically validated, Shareable with your care team, Built by doctors), and the two medical directors on the right, Dr. Lubna Ali and Dr. Vijesh Vijayan, as black-and-white portraits (`assets/doc-lubna.webp`, `assets/doc-vijesh.webp`, both cropped to 4:5 from the photos supplied). The portraits open upwards as they come into view, drift at slightly different speeds as you scroll, and zoom a touch on hover. Dr. Lubna's photo is cropped above the glass she is holding and leaves out the person beside her.
7. **Close:** a large rounded panel on the blue gradient. The heading, the line under it, App Store and Google Play badges and a "Talk to Orb on WhatsApp" button sit on the left, and the runner (`assets/cta-runner.webp`) stands on the right, her head rising above the top edge of the panel. On phones the runner sits below the buttons. **The three links point to `#` for now: add the real App Store, Google Play and WhatsApp links before publishing.**

On phones, the pinned story becomes a normal vertical flow and the hub turns into a two-column list. People who turn on reduced motion in their system settings see every section fully drawn, with no animation.

## Footer

Dark, to close the page: the white "orb powered by Cureocity" logo with "You set the goal. Orb handles the rest.", and on the right the App Store and Google Play badges and a WhatsApp button. Below are four link columns:
- **Orb:** Meet Orb, How it works, What Orb remembers, Always on.
- **Connect:** Orb on WhatsApp, Health apps, Download the app.
- **Trust:** Built by doctors, Your data and privacy, Medical disclaimer.
- **Company:** About Cureocity, Contact us, Privacy policy, Terms of use.

Then © 2026 Cureocity, the icon credit and "Back to top", over a giant faint Orb wordmark. Links to sections on this page work. Your data and privacy, Medical disclaimer, About, Contact, Privacy policy, Terms and the store/WhatsApp links are `#` placeholders until those pages and links exist.

## Replace the hero image

The hero photo is a transparent cut-out exported from the 6912×4468 original (`Herso.png`) at two sizes: `assets/hero-man.webp` (2000×1293) and `assets/hero-man-3456.webp` (3456×2234) for sharp retina and phone screens; the browser picks one through `srcset`. Re-export both from the original if it changes. If you swap it, keep the same size and framing, or update `PHONE` at the top of the hero block in `main.js` (the phone's centre x and top edge, as fractions of the photo). The messages rise from that point. The line to Orb is the `hl-path` in `index.html`, drawn in the same 2000×1293 coordinates. The background gradient is `assets/hero-grad.webp`.

## Example values

Some values in the UI cards are illustrative examples, not product data: "Get fit at home", "20 min", "Veg bowl · 600 kcal", the hero chat lines, the Assess rep counts and exercise names read from the clips, the Follow-up wording for the Easy and Just right answers, the notes and memory lines, the trainer's rep count starting at 9 (the clip is treated as the last three reps of the final set), "Up next: Leg extension, 4 sets", the Warm-up log row, Orb's coaching line in the training clip ("Smooth press. Keep your core tight.") and the generator status lines, "Reps 12/15", "Sleep 1 hr below usual", the Memory pills (Dr. Meera, Coach Arjun, "run 5 km by March", "Vegetarian, no peanuts", "Left knee sore after lunges", "Night shift on Thursdays", "1.5 L of water", "Resting HR back to 62", "Shoulder press up to 8 kg"), the Noticed sleep values (6h 10m, usual 7h 10m, 9:40 AM), the WhatsApp day (lower body 25 min at 6:30 PM, veg bowl 600 kcal and 32 g protein, moved to 8 PM, 4 days this week, knee felt better), "Mon–Fri · shorter" and the swap and keep messages. Check them against the real product before you publish.
