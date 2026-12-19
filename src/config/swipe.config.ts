// The swipe and its effects (STYLE §5.2, §6): when a drag counts, how the card moves, and how long
// each swipe animation lasts. JavaScript needs these timings (to lock input and tidy up), so they
// live here and CardStack hands them to CSS as variables.

// ─── When a drag counts ───

/** A drag commits once the card has moved this part of its width… */
export const COMMIT_DISTANCE_RATIO = 0.35
/** …or when it's flicked faster than this, in px per ms. */
export const COMMIT_SPEED_PX_PER_MS = 0.5
/** A flick must still move the card this far, so a twitchy tap is not a swipe. */
export const FLICK_MIN_DISTANCE_PX = 24
/** How far the finger moves before the drag is judged sideways (a swipe) or vertical (ignored). */
export const DIRECTION_LOCK_PX = 10
/** The flick speed is measured over the last part of the drag only. */
export const VELOCITY_WINDOW_MS = 100

// ─── How the card moves ───

/** The card turns 1° for every this many px it moves. */
export const PX_PER_DEGREE = 14
/** On the last card Skip isn't allowed: dragged left, the card follows only this part of the move. */
export const BLOCKED_DRAG_RESISTANCE = 0.3
/** The flight off screen: how far (in card widths) and how much the card turns. */
export const FLY_DISTANCE_RATIO = 1.5
export const FLY_ROTATE_DEG = 28

// ─── Timings ───

/** The card flies off screen. */
export const FLY_OUT_MS = 250
/** The next card springs up from the pile. Input is locked meanwhile, so one swipe counts once. */
export const NEXT_CARD_MS = 180
/** A card released too early springs back to the middle. */
export const SPRING_BACK_MS = 320
/** A "no" shake when Skip is pressed on the last card. */
export const NUDGE_MS = 300

// ─── Effects on Guessed ───

/** Small sage dots bursting from the card. */
export const BURST_DOT_COUNT = 12
export const BURST_MIN_DISTANCE_PX = 70
export const BURST_MAX_DISTANCE_PX = 150
export const BURST_MS = 650
/** The "+1" floating up from the team pill. */
export const SCORE_POP_MS = 700
