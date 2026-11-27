package hitcounter;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Duration;
import java.time.Instant;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("HitCounter, part 1, hidden cases")
class HitCounterHiddenTest {
    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
    private final HitCounter counter = new HitCounter(clock);

    @Test
    @DisplayName("counting twice gives the same answer")
    void countDoesNotChange() {
        counter.hit();

        assertEquals(1, counter.count());
        assertEquals(1, counter.count());
    }

    @Test
    @DisplayName("ten thousand hits in one second are all counted")
    void manyHits() {
        for (int i = 0; i < 10_000; i++) {
            counter.hit();
        }

        assertEquals(10_000, counter.count());
    }

    @Test
    @DisplayName("one hit in every second of the window gives 300, and the oldest leaves one second later")
    void everySecond() {
        counter.hit();
        for (int second = 1; second < 300; second++) {
            clock.advance(Duration.ofSeconds(1));
            counter.hit();
        }
        assertEquals(300, counter.count());

        clock.advance(Duration.ofSeconds(1));

        assertEquals(299, counter.count());
    }

    @Test
    @DisplayName("a hit counts in the second it falls in, whatever the milliseconds")
    void subSecond() {
        clock.advance(Duration.ofMillis(999));
        counter.hit();
        clock.advance(Duration.ofMillis(1));
        counter.hit();

        clock.advance(Duration.ofSeconds(299).plusMillis(500));

        assertEquals(1, counter.count());
    }

    @Test
    @DisplayName("hits two laps apart never mix")
    void twoLaps() {
        counter.hit();
        counter.hit();
        clock.advance(Duration.ofSeconds(600));
        counter.hit();

        assertEquals(1, counter.count());
    }

    @Test
    @DisplayName("a counter needs a clock")
    void clockRequired() {
        assertThrows(NullPointerException.class, () -> new HitCounter(null));
    }
}
