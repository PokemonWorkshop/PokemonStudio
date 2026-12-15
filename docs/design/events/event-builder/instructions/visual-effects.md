---
summary: The instructions that act on the screen and on what appears on it.
status: draft
last_reviewed: 2026-10-31
---

# Visual effects

The Visual effects category groups the instructions that act on the screen and on what appears on it.

## Change screen tone

> 🚧 **This instruction is still being explored.**

Change screen tone lets users tint the screen with a color, at once or gradually.

## Show animation

> 🚧 **This instruction is still being explored.**

Show animation lets users play an animation on the player, an event, or a position on the map.

## Show screen animation

Show screen animation lets users flash or shake the whole screen.

### Parameters

| Parameter                    | Description                                                                   |
| ---------------------------- | ----------------------------------------------------------------------------- |
| Effect                       | Selects Flash or Shake.                                                       |
| Color                        | The flash's color, selected with a color picker.                              |
| Opacity                      | The flash's opacity, from 0 (transparent) to 255 (opaque).                    |
| Power                        | The strength of the shake, from 1 to 9.                                       |
| Speed                        | The speed of the shake, from 1 to 9.                                          |
| Duration                     | Duration in seconds (0.001 to 99). Defaults to 1.                             |
| Wait for animation to finish | Controls whether the sequence waits for the effect to finish. Off by default. |

### Node

The same fields are editable directly on the node. From top to bottom, the node's body holds:

1. Effect
2. Color and Opacity for Flash, or Power and Speed for Shake
3. Duration
4. Wait for animation to finish

## Show emotion

> 🚧 **This instruction is still being explored.**

Show emotion lets users make an emotion appear above the player or an event, to convey how that character reacts.

## Manage image

> 🚧 **This instruction is still being explored.**

Manage image lets users place an image on the screen and change its position, size, or opacity.

## Manage camera

> 🚧 **This instruction is still being explored.**

Manage camera lets users move or zoom the camera, center it on a target, and reset it.

## Ideas

- **Manage dynamic light** could let users light up parts of a map.
