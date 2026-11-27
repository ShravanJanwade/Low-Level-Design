package hitcounter;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.List;

/** Runs parts 1 and 2: hits on three endpoints, counted per endpoint and in total as the window slides. */
public final class Main {
    private static final DateTimeFormatter TIME = DateTimeFormatter.ofPattern("HH:mm:ss");
    private static final List<String> ENDPOINTS = List.of("/login", "/search", "/checkout");

    public static void main(String[] args) {
        ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
        KeyedHitCounter<String> counter = new KeyedHitCounter<>(clock);

        hit(counter, "/login", 2);
        hit(counter, "/search", 5);
        report(counter, clock);
        clock.advance(Duration.ofSeconds(200));
        hit(counter, "/checkout", 1);
        hit(counter, "/search", 1);
        report(counter, clock);
        clock.advance(Duration.ofSeconds(100));
        report(counter, clock);
    }

    private static void hit(KeyedHitCounter<String> counter, String endpoint, int times) {
        for (int i = 0; i < times; i++) {
            counter.hit(endpoint);
        }
    }

    private static void report(KeyedHitCounter<String> counter, ManualClock clock) {
        StringBuilder line = new StringBuilder(TIME.format(LocalTime.ofInstant(clock.instant(), ZoneOffset.UTC)));
        for (String endpoint : ENDPOINTS) {
            line.append("  ").append(endpoint).append(' ').append(counter.count(endpoint));
        }
        System.out.println(line.append("  total ").append(counter.total()));
    }
}
