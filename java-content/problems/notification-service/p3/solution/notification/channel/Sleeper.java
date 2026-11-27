package notification.channel;

import java.time.Duration;

/** Waits for a while. Tests pass one that only moves a ManualClock, so nothing really waits. Leave this file as it is. */
@FunctionalInterface
public interface Sleeper {
    void sleep(Duration duration);
}
