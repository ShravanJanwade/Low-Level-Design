package hitcounter;

import java.time.Duration;
import java.time.Instant;

/** The configurable-window extension: the same buffer counts hits in the last ten seconds. */
public final class Main {
    public static void main(String[] args) {
        ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
        HitCounter lastTenSeconds = new HitCounter(clock, Duration.ofSeconds(10));

        lastTenSeconds.hit();
        lastTenSeconds.hit();
        clock.advance(Duration.ofSeconds(9));
        lastTenSeconds.hit();
        System.out.println("After 9 seconds: " + lastTenSeconds.count());
        clock.advance(Duration.ofSeconds(1));
        System.out.println("After 10 seconds, the first two have left: " + lastTenSeconds.count());
    }
}
