# Rishabh Tripathi portfolio design system

This is the implementation guide for the current site. DESIGN_SYSTEM.md records the original concept.

## 1. Visual theme and atmosphere

A bright, playful developer’s desk. Give Rishabh’s name and a hand-built retro computer equal visual weight. The handwritten prompt, pixel expression and green keys make the scene personal. Keep the rest of the page quieter so that the projects, career timeline and credentials remain easy to scan. Target an airy density of 3/10, asymmetric layout of 7/10 and motion intensity of 8/10.

## 2. Color palette and roles

- Paper (#F7F9F8) is the main canvas and the light text color in the footer.
- Ink (#17211F) anchors headings and the main action. The footer uses a charcoal green (#111716) surface with a low-contrast square grid.
- Graphite (#505B58) carries paragraphs, issuers and other secondary copy.
- Mist (#EAF0ED) separates the career timeline from the project gallery.
- Hairline (#D5DFDB) separates credentials, disclosures and the technology strip.
- Pine (#137D62) marks the logo, focus indicators, progress and punctuation. Use deep pine (#09664E) for small accent text and mint (#76E0B3) against dark surfaces. Keep product imagery in its native colors.

## 3. Typography rules

Use local Latin variable Manrope for display and body. Set the name at 800 weight, 0.96 leading, −0.066em tracking and a responsive 70–156px size. Use 750 weight with −0.06em tracking for section headings. Body text is 15–19px with relaxed 1.65 leading and at most 54ch per paragraph. Use Space Grotesk for the tool names and a system monospace for small, uppercase dates and section numbers. Keep numeral spacing steady.

## 4. Components

- Use a dark, round-ended primary link and a thin outlined contact link. Give each control a target of at least 44px, a clear focus ring, directional arrow movement and pressed feedback.
- Put the compact RT mark in the header. Keep navigation centered between it and the contact link. The active link has a green underline.
- Place the 3D computer in its own column against a fading dot grid. Reserve an 8 by 7 frame even when loading. The WebP is the first frame. Show the drag prompt only while the scene is interactive.
- Project previews have 18px corners, no surrounding card shell and visibly labeled links. Keep text and links available on touch and keyboard. Distinguish original graphic covers from application screenshots.
- The photography section pairs a silver rangefinder with a short introduction. Move the lens, iris and reflections independently on scroll. Follow with two rows of prints, putting the wide frames at opposite ends. Pan the photos inside fixed windows, preserve their colors and show the complete uncropped image in the viewer. Keep the numbered thumbnail grid scrollable and the close control in view.
- A continuous vertical line connects milestones. Credentials use hairline rows with clearly separated title, issuer, date and verification link. Use native disclosures for long lists and interests.
- The footer pairs a three-line invitation with a mint email link. Keep the RT mark, navigation, profiles, phone and back-to-top link below a thin divider. Stack the invitation above the email link on phones. Use the existing motion control for both the headline reveal and the fading halftone cursor trail.

## 5. Layout principles

Use a grid contained to 1380px with approximately 7% side margins. The hero has a left-aligned title and a slightly wider visual column. Leave space between content and illustration at every width. Collapse to one column below 768px, where the menu becomes a disclosure and the computer follows the introduction. Use flexible section spacing and stable viewport units.

## 6. Motion and interaction

Use a short staggered entrance, GSAP scroll reveals, linked progress, layered parallax and pointer tilt. Move the desk and text at different rates. Pan project artwork inside stable frames to keep links easy to target. Use transform and opacity for movement. The technology strip loops at a constant speed with one accessible list. Keep native scrolling, a pause control and reduced-motion support. Render the scene on demand during gestures and changes in expression. Load the visible 3D computer automatically on every connection and keep the poster in place until the first frame is ready. The static page must remain useful before scripts arrive.

## 7. Anti-patterns

Never add a blocking intro, hidden content that requires hover, a custom cursor, scroll hijacking, a centered hero, overlapping text, equal three-card rows, decorative spinners, emoji, neon glows, gradient headlines, pure black, Inter, generic serifs, broken remote placeholders, invented achievements, fake metrics, generic marketing copy or empty scrolling instructions.
