# ASTROVA UI Direction

## Design Read

Student science learning interface for SD/MI, in a calm and playful editorial style. ENERGY 2 / RHYTHM 2 / MOTION 1. The visual focus is the next learning action. The welcome screen uses a flat violet wave field and phone previews. Learning screens use white and pale violet surfaces with subject illustrations drawn in violet linework.

UI/UX Pro Max results support a restrained minimal layout and the Nunito plus DM Sans pairing. The owner-supplied product reference specifies the palette below. Generic blue palettes and clay shadows were not used because the owner specified purple, white, and no visual effects.

## Owner override: Jendela Retro (supersedes the sections below where they conflict)

The owner supplied a retro "windows" collage reference and asked to change all colors, layout, and icons to that theme. Dial: ENERGY 3 / RHYTHM 2 / MOTION 1.

Reasons (R-01, R-31):
- Gradient is allowed only for the page shell and the welcome screen. Reason: it is the brand identity requested by the owner (cyan to violet field behind white windows). Learning content always sits on white window surfaces, so text contrast never depends on the gradient.
- Hard 4px offset shadow only on primary buttons and the feature window. Reason: it is the "chunky sticker" language of the reference and marks what can be pressed. No blur, glow, or soft shadow.
- Each screen is a window with a 26px title bar. The bar color (pink, yellow, cyan, purple) comes from the screen's purpose (data-tone on main), so color carries meaning: pink = home/result, cyan = explore/teacher, yellow = lab/collection, purple = profile/admin. Title bars have no fake window controls.
- Sparkle stickers appear only on welcome and are decorative (aria-hidden). Nav icons are filled glyphs (house, compass, star, smiley) because the 4 destinations are few and need quick recognition by grade IV to V students.
- Palette tokens: ink #2A1458, purple #7B2FF7, cyan #29C5F6, pink #FF4FB4, yellow #FFD93D, green #2FBF71, light tints #C4EFFF / #FFC9E8 / #FFF2A8, background #F5EFFF. Text on pink or cyan uses ink, never white. Yellow carries ink text.
- Font: Nunito is mapped to the local rounded system face; no external font download.
- The reference image is used only as a visual language; its artwork is not copied.

## User direction

- Use purple and white as the visible product palette.
- Do not use gradients, shadows, glow, blur, or decorative animation.
- Keep the learning task and its next action as the focal point.
- Use a clean, readable layout with varied composition by task: dashboard, quest, and lab should not repeat the same card grid.
- Use short Indonesian copy suitable for elementary students.
- Mark all sample progress as demo data.
- Keep learning progress separate from XP.

## Tokens

| Token | Value | Use |
|---|---|---|
| `primary-purple` | `#7139C8` | Primary action, active navigation, selected state |
| `secondary-purple` | `#9569E8` | Large illustration detail only, not small text |
| `light-purple` | `#DCCBFF` | Quiet illustration fills and separators |
| `deep-purple` | `#241443` | Welcome screen field and high contrast text |
| `text` | `#25213A` | Main text and headings |
| `white` | `#FFFFFF` | Main surface and text on primary action |
| `background` | `#F7F5FC` | Learning screen background |

Contrast ratios: primary purple on white 6.73:1, primary purple on background 6.22:1, deep purple on white 16.72:1, text on background 14.31:1. Secondary purple on white is 3.84:1, so use it only for large illustration details, never normal text. Keep state labels visible in text as well as shape or color.

## Type and layout

- Headings: Nunito 700–800, with system sans fallbacks.
- Body: DM Sans 400–500, with system sans fallbacks.
- Body text: 16px minimum, line height 1.5.
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64px.
- Content frames: 390×844 mobile and 1440×1024 desktop.
- Controls: 48px minimum touch target and at least 8px between adjacent controls.
- Radius: 24px for the featured learning surface, 16px for supporting panels, 10px for buttons and fields.
- No shadows or animated transitions. Use an immediate active state and a visible 3px keyboard focus outline.

## Motif and rationale

The supplied reference informs the flat purple backdrop, layered wave silhouette, and overlapping phone previews. The device previews show actual ASTROVA learning content rather than generic education imagery. The orbit and observation path appears as a violet line only when it connects a science object to the current learning step.

## Fixed theme rationale

Use the white and pale-lavender theme throughout this student prototype. The stable light surface keeps reading and simulation labels consistent in a classroom. The product owner also specified violet and white for this design pass.
