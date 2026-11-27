package eventbus.bus;

import java.util.Objects;

/** An event one subscriber could not handle, after the retry policy gave up on it. */
public record DeadLetter(Object event, String subscriber, int attempts, RuntimeException lastFailure) {
    public DeadLetter {
        Objects.requireNonNull(event, "event");
        Objects.requireNonNull(subscriber, "subscriber");
        Objects.requireNonNull(lastFailure, "lastFailure");
    }
}
