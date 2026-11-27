package hitcounter;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.Instant;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("KeyedHitCounter with a cap on keys, part 3")
class BoundedMemoryTest {
    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
    private final KeyedHitCounter<String> counter = new KeyedHitCounter<>(clock, 2);

    @Test
    @DisplayName("with room for two keys, a third key makes the counter forget the key hit least recently")
    void forgetsLeastRecentlyHit() {
        counter.hit("a");
        counter.hit("b");
        counter.hit("a");

        counter.hit("c");

        assertEquals(2, counter.trackedKeys());
        assertEquals(0, counter.count("b"));
        assertEquals(2, counter.count("a"));
        assertEquals(1, counter.count("c"));
    }

    @Test
    @DisplayName("total still counts the hits of a forgotten key")
    void totalKeepsForgottenHits() {
        counter.hit("a");
        counter.hit("b");
        counter.hit("c");

        assertEquals(3, counter.total());
    }

    @Test
    @DisplayName("a forgotten key that comes back starts again from zero")
    void comesBackFresh() {
        counter.hit("a");
        counter.hit("a");
        counter.hit("b");
        counter.hit("c");

        counter.hit("a");

        assertEquals(1, counter.count("a"));
    }
}
