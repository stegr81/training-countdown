# Training Countdown

A static browser timer for training breaks and course starts. Open `index.html` in a browser to use it locally. The app includes its photographs and needs no build step, dependencies or network requests to run locally.

## Using the timer

- Choose a preset, adjust the number of minutes or select a local time of day, then start the countdown. The time-of-day picker uses the next occurrence of the selected time.
- Open **Custom messages** to edit the title and the message displayed when time is up. Duration timers support pause and resume. The local clock continues updating after the countdown finishes.
- Use **Fullscreen** when presenting. The background changes every 45 seconds, and you can pause the rotation or change images manually. Automatic rotation starts paused when the browser requests reduced motion.
- Existing `time`, `message` and `finished` query parameters work on the new page. Links such as `?time=14:00&message=Lunch%20break&finished=Welcome%20back` start immediately and use today's date, as in the original timer.

## GitHub Pages

Push this repository to GitHub. Under **Settings → Pages**, select **Deploy from a branch**. Choose **main** and **/(root)**, then save. GitHub will display the published URL on the Pages settings screen. The `.nojekyll` file allows Pages to serve the static files as-is. [GitHub Pages publishing documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Background photographs

- [Original timer backdrop](https://images.unsplash.com/photo-1519681393784-d120267933ba)
- [Milky Way over Silverthorne by Nathan Anderson](https://unsplash.com/photos/L95xDkSSuWw)
- [Dark Night in the Dolomites by Marek Piwnicki](https://unsplash.com/photos/SumjjLhysZM)
