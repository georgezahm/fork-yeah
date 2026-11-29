# Fork Yeah

A friendly meal-plan and weight-loss web app. Upload a meal plan spreadsheet from your dietitian and Fork Yeah gives you:

- **Today**: your meals as a path, calories left, water in litres, steps, and little extras with about 1,000 foods.
- **Plan**: the 7-day menu with recipes and mix and match between days.
- **Groceries**: a list for 1 to 7 days, with amounts and average La Valeur prices.
- **Progress**: weight since Day 1, weekly photos and badges.
- **Settings**: daily calories, foods you don't eat, reminders, English and Arabic.

Everything is saved on the phone (browser storage). No account, no server, no AI.

## Use it

Open the GitHub Pages link on your phone. In Chrome on Android: menu ⋮ › **Add to Home screen** (or **Install app**). On iPhone in Safari: Share › **Add to Home Screen**.

## Project layout

```
index.html            built app (served by GitHub Pages)
manifest.webmanifest  install info for phones
sw.js                 offline cache (bump VERSION after each new build)
icons/                app icons
src/                  source: app.js, data.js (foods, prices, tips), i18n.js (English/Arabic), icons.js, parser.js (reads .xlsx/.csv plans), shell.html (HTML + CSS)
tools/build.py        builds index.html from src/
tools/foods.txt       extra-food list (name|icon|portion=kcal)
tools/prices-lavaleur.md  how the grocery prices were collected
```

## Build

```
pip install pillow
python3 tools/build.py
```

Then bump `VERSION` in `sw.js`, commit and push. Meal plans are not stored in this repository: each person uploads their own on their phone.
