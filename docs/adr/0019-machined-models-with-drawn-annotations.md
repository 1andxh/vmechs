# 0019. Lesson models are machined, with the drawing laid over them

## Status

Proposed, on every lesson scene. If accepted, it replaces how ADR 0010 and ADR 0015 say lessons are lit and outlined. The part colours of ADR 0015 stay.

## Context

The maintainer asked for much better-looking, sharper models and animation. The scenes were built from raw boxes and extrusions with hard edges, in bright matte part colours with a thick outline, lit without shadows. They read as toy-like, floated on the page, and snapped from one step's layout to the next.

## Decision

- **One canvas.** Every lesson draws in `MachineCanvas.svelte`. It is sharp on high-density screens, and its neutral tone mapping keeps the part colours true; without it the gold drifted towards tan.
- **Machined parts.** Every part has rounded edges: rounded boxes, and a small bevel on extruded shapes (`shapes.ts`). Surfaces come from `Finish.svelte`, in four kinds:
  - aluminium for structure;
  - steel for pins, rods, stems and handles;
  - anodised for a part in its lesson colour (ADR 0015), only slightly metallic so the colour still reads;
  - rope for rope.
- **Grounded.** A soft contact shadow lies where the machine stands. `Studio.svelte` lays it when a scene names its ground; the engine lays its own. The pulley, wheel and axle, and screw hang or stand without one, and the gears are seen from above.
- **No outline pass.** The shading separates the parts; `InkRenderer` is no longer used by any lesson. The unused V8 and hero-engine scenes still import it and are left as they are.
- **The drawing is flat.** Force arrows (`ForceArrow.svelte`) and dimension lines (`Dimension.svelte`) are unlit, in the darker text shades of the part colours. They sit just in front of the machine.
  - Each arrow is labelled with its force in newtons, beside its middle.
  - Dimensions show the sizes that set each machine's advantage, with extension lines and slash ticks as in an engineering drawing. These are the lever's arms, the wheel's and axle's radii, the slope's length and height, the wedge's length and thickness, and the screw's pitch. A label slides past the end of the line when the feature is too small to hold it.
  - Every number comes from the lesson's tested functions, which are in real metres and newtons.
  - The pulley's sizes don't set its advantage, so it has arrows only. The gears' advantage is their tooth counts, so they have no drawing.
- **Gliding between steps.** When the step changes, the drawn values ease to the new step's over 0.35 s (`glide.ts`, `useGlide.svelte.ts`). Within a step, and while scrubbing, they follow the driving value exactly. With reduced motion they jump. The driving value stays the single source of truth; the glide only smooths what is drawn.
  - Labels read the glided values, so they count across with the parts rather than jumping ahead.
  - Flags such as which side is driven switch at once.
  - The pulley does not glide, because its rope count changes the machine's shape. The gears and the engine have one continuous setup, so they have nothing to glide.

## Consequences

- During a glide, the numbers readout above the stage already shows the new step while the drawing counts across. The two agree again within 0.35 s.
- The screw's thread is rebuilt on every frame of a glide when the pitch changes (about 20 frames). It costs little, but it hasn't been measured on a phone.
- The contact shadow re-renders on every frame the scene draws. The scenes draw on demand, so this costs nothing while still, but the frame rate on a mid-range phone has not been measured.
