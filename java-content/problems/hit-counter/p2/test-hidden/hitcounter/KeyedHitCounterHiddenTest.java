package hitcounter;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Duration;
import java.time.Instant;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("KeyedHitCounter, part 2, hidden cases")
class KeyedHitCounterHiddenTest {
    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
    private final KeyedHitCounter<String> counter = new KeyedHitCounter<>(clock);

    @Test
    @DisplayName("a null key is refused")
    void nullKey() {
        assertThrows(NullPointerException.class, () -> counter.hit(null));
        assertThrows(NullPointerException.class, () -> counter.count(null));
    }

    @Test
    @DisplayName("a thousand keys hit once each give a total of a thousand")
    void manyKeys() {
        for (int i = 0; i < 1_000; i++) {
            counter.hit("/item/" + i);
        }

        assertEquals(1_000, counter.total());
        assertEquals(1, counter.count("/item/999"));
    }

    @Test
    @DisplayName("equal keys share one count")
    void equalKeys() {
        counter.hit(new String("/login"));
        counter.hit(new String("/login"));

        assertEquals(2, counter.count("/login"));
    }

    @Test
    @DisplayName("once every hit is older than five minutes, every count and the total are zero")
    void allExpired() {
        counter.hit("/login");
        counter.hit("/search");
        clock.advance(Duration.ofSeconds(300));

        assertEquals(0, counter.count("/login"));
        assertEquals(0, counter.count("/search"));
        assertEquals(0, counter.total());
    }

    @Test
    @DisplayName("a new counter's total is zero")
    void emptyTotal() {
        assertEquals(0, counter.total());
    }

    @Test
    @DisplayName("a counter needs a clock")
    void clockRequired() {
        assertThrows(NullPointerException.class, () -> new KeyedHitCounter<String>(null));
    }
}
