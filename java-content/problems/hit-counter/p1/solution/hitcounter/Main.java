package hitcounter;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;

/** Runs part 1: hits arrive over seven and a half minutes, and the count drops as old ones leave the window. */
public final class Main {
    private static final DateTimeFormatter TIME = DateTimeFormatter.ofPattern("HH:mm:ss");

    public static void main(String[] args) {
        ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
        HitCounter counter = new HitCounter(clock);

        hits(counter, clock, 3);
        clock.advance(Duration.ofSeconds(150));
        hits(counter, clock, 2);
        clock.advance(Duration.ofSeconds(149));
        report(counter, clock, "the first hits are 299 seconds old");
        clock.advance(Duration.ofSeconds(1));
        report(counter, clock, "the first hits are exactly five minutes old");
        clock.advance(Duration.ofSeconds(150));
        report(counter, clock, "every hit is older than five minutes");
    }

    private static void hits(HitCounter counter, ManualClock clock, int times) {
        for (int i = 0; i < times; i++) {
            counter.hit();
        }
        report(counter, clock, times + " hits");
    }

    private static void report(HitCounter counter, ManualClock clock, String what) {
        System.out.println(TIME.format(LocalTime.ofInstant(clock.instant(), ZoneOffset.UTC)) + "  " + what + ": count " + counter.count());
    }
}
