/** Thrown when a check cannot be completed; the routine is paused and the bot says why. */
export class RoutineWatchError extends Error {}

/**
 * Thrown when a check cannot run yet for a passing reason; it is retried, not paused. With
 * `unreachable`, the watched source itself did not answer: the check tries again on the watch's
 * own interval and counts toward telling the bot, instead of retrying within a minute.
 */
export class RoutineWatchRetry extends Error {
  constructor(
    message?: string,
    readonly unreachable = false,
  ) {
    super(message);
  }
}

/**
 * Thrown when an integration could not be read. Nothing tells a passing outage from a fault the
 * user has to fix, so the routine pauses only when its next check fails too.
 */
export class RoutineWatchToolFailure extends RoutineWatchError {}
