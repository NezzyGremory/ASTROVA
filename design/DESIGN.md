# ASTROVA UI Direction

## Design Read

Student science learning interface for SD/MI, in a calm and playful editorial style. ENERGY 2 / RHYTHM 2 / MOTION 1. The visual focus is the next learning action. The welcome screen uses a flat violet wave field and phone previews. Learning screens use white and pale violet surfaces with subject illustrations drawn in violet linework.

UI/UX Pro Max results support a restrained minimal layout and the Nunito plus DM Sans pairing. The owner-supplied product reference specifies the palette below. Generic blue palettes and clay shadows were not used because the owner specified purple, white, and no visual effects.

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
