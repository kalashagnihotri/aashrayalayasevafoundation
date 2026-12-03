# Through the Door

[Open the local homepage preview](http://127.0.0.1:3000/design/journey). Wheel, trackpad, touch, arrow keys and the scrollbar all move through the same sequence. Scroll backwards to reverse it. On mobile, use **Still view** beside the location before entering the story. On desktop, the control remains available while reading.

[Watch the 18-second Chromium capture](scroll-walkthrough.mp4).

| Moment | Desktop | Mobile |
|---|---|---|
| Arrival | [Opening](arrival-1440.jpg) · [Welcome](welcome-1440.jpg) | [Opening](arrival-390.jpg) · [Welcome](welcome-390.jpg) |
| Purpose | [Flower opening](seva-opening-1440.jpg) · [Shift in copy](seva-open-1440.jpg) | [Flower opening](seva-opening-390.jpg) · [Shift in copy](seva-open-390.jpg) |
| The Shelter | [Foothills](foothills-1440.jpg) | [Foothills](foothills-390.jpg) |
| Daily life | [Collage](collage-1440.jpg) | [Swipe gallery](collage-390.jpg) |
| Still view | [Full page](still-full-1440.jpg) | [Full page](still-full-390.jpg) |

Arrival starts with a portrait in an arch. Native scroll opens the crop across the viewport as the title gives way to the welcome. In the purpose chapter, the petals unfold and a conversation photograph emerges as the copy changes. The Shelter moves through a foothills photograph while foreground contours shift independently. Life reveals the collage in sequence. Explore it directly by swiping the frames or moving the accessible slider. The invitation keeps its links stationary as the contours draw in.

The model removal applies to the published local homepage and all three review previews. The active CMS release retains its approved Shelter image and caption. Its eligible desktop layout uses a native-scroll crop and the existing still option. Threshold and Courtyard retain their labelled illustrations. Through the Door uses landscapes, people, type and drawn foliage.

## Visual review

The reference's pinned visual field informed the pacing. The compositions, words, supplied photography and identity are Aashrayalaya's. [Siteforge reference](https://siteforge-roan.vercel.app/)

Antigravity implemented the progress-indicator draft in isolation and reviewed six rendered moments on desktop and mobile. The review and browser inspection prompted earlier completion of the text reveals, an adjusted mobile portrait focal point, a larger initial purpose-photo aperture, a full-frame swipe gallery and moving the mobile motion control away from reading content. Axe also caught a keyboard-focus issue in the gallery, which was corrected.

The supplied concept imagery remains visibly labelled. Large image plates, particularly the foothills shot, would benefit from the individually composed masters described in the [asset brief](../design-review/asset-briefs.md).

## Local verification

Run `./scripts/npm run qa:journey` while the local site is running. Set `JOURNEY_CAPTURE_DIR` to save the review images. The script checks seven viewport widths, reverse scrub, mobile gallery selection, keyboard access, the still option and live reduced-motion preference changes. It also runs axe at 390px and 1440px.

The optimized build, type check, lint, all 18 existing tests and 100 checks in the full local browser suite passed. The published pointer was checked after testing and was still CMS release 4.

The site-specific layout is available for visual evaluation. The source change does not publish a new CMS release.
