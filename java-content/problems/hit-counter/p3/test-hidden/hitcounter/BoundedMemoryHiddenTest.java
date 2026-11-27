package hitcounter;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Instant;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("KeyedHitCounter with a cap on keys, part 3, hidden cases")
class BoundedMemoryHiddenTest {
    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));

    @Test
    @DisplayName("a cap below one key is refused")
    void capBelowOne() {
        assertThrows(IllegalArgumentException.class, () -> new KeyedHitCounter<String>(clock, 0));
    }

    @Test
    @DisplayName("counting a key does not make it recent")
    void countDoesNotRefresh() {
        KeyedHitCounter<String> counter = new KeyedHitCounter<>(clock, 2);
        counter.hit("a");
        counter.hit("b");
        counter.count("a");

        counter.hit("c");

        assertEquals(0, counter.count("a"));
        assertEquals(1, counter.count("b"));
    }

    @Test
    @DisplayName("with room for one key, each new key replaces the last")
    void capOfOne() {
        KeyedHitCounter<String> counter = new KeyedHitCounter<>(clock, 1);
        counter.hit("a");
        counter.hit("b");

        assertEquals(1, counter.trackedKeys());
        assertEquals(0, counter.count("a"));
        assertEquals(1, counter.count("b"));
    }

    @Test
    @DisplayName("the counter without a cap remembers every key")
    void noCap() {
        KeyedHitCounter<Integer> counter = new KeyedHitCounter<>(clock);
        for (int key = 0; key < 1_000; key++) {
            counter.hit(key);
        }

        assertEquals(1_000, counter.trackedKeys());
    }

    @Test
    @DisplayName("hitting a remembered key never makes the counter forget anything")
    void knownKeyNeverEvicts() {
        KeyedHitCounter<String> counter = new KeyedHitCounter<>(clock, 2);
        counter.hit("a");
        counter.hit("b");

        counter.hit("a");
        counter.hit("b");

        assertEquals(2, counter.trackedKeys());
        assertEquals(2, counter.count("a"));
    }
}
