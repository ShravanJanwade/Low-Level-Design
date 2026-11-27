package hitcounter;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.Duration;
import java.time.Instant;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("HitCounter, part 1")
class HitCounterTest {
    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
    private final HitCounter counter = new HitCounter(clock);

    @Test
    @DisplayName("a new counter has no hits")
    void startsEmpty() {
        assertEquals(0, counter.count());
    }

    @Test
    @DisplayName("hits in the same second all count")
    void sameSecond() {
        counter.hit();
        counter.hit();
        counter.hit();

        assertEquals(3, counter.count());
    }

    @Test
    @DisplayName("hits spread over the last five minutes all count")
    void spreadOverWindow() {
        counter.hit();
        clock.advance(Duration.ofSeconds(60));
        counter.hit();
        clock.advance(Duration.ofSeconds(239));
        counter.hit();

        assertEquals(3, counter.count());
    }

    @Test
    @DisplayName("a hit exactly five minutes old no longer counts")
    void exactlyFiveMinutes() {
        counter.hit();
        clock.advance(Duration.ofSeconds(299));
        assertEquals(1, counter.count());

        clock.advance(Duration.ofSeconds(1));

        assertEquals(0, counter.count());
    }

    @Test
    @DisplayName("after a long quiet spell, old hits are gone and new ones count from zero")
    void quietSpell() {
        counter.hit();
        counter.hit();
        clock.advance(Duration.ofHours(1));

        counter.hit();

        assertEquals(1, counter.count());
    }

    @Test
    @DisplayName("a slot reused five minutes later starts again from zero")
    void slotReuse() {
        counter.hit();
        clock.advance(Duration.ofSeconds(300));

        counter.hit();

        assertEquals(1, counter.count());
    }
}
