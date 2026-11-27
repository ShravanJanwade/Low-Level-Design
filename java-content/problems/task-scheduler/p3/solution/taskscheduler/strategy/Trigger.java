package taskscheduler.strategy;

import java.time.Instant;
import java.util.Optional;

/** Decides when a task runs again: never, for a one-off task, or on a repeating schedule. */
@FunctionalInterface
public interface Trigger {
    /** The next time the task is due, strictly after now, or empty when it never runs again. */
    Optional<Instant> nextRunAfter(Instant now);

    /** The trigger of a one-off task: it never runs again. */
    static Trigger once() {
        return now -> Optional.empty();
    }
}
