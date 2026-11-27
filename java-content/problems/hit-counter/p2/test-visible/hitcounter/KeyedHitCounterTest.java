package hitcounter;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.Duration;
import java.time.Instant;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("KeyedHitCounter, part 2")
class KeyedHitCounterTest {
    private final ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
    private final KeyedHitCounter<String> counter = new KeyedHitCounter<>(clock);

    @Test
    @DisplayName("each key counts only its own hits")
    void separateKeys() {
        counter.hit("/login");
        counter.hit("/login");
        counter.hit("/search");

        assertEquals(2, counter.count("/login"));
        assertEquals(1, counter.count("/search"));
    }

    @Test
    @DisplayName("a key never hit has a count of zero")
    void unknownKey() {
        counter.hit("/login");

        assertEquals(0, counter.count("/checkout"));
    }

    @Test
    @DisplayName("total counts every key's hits in the window")
    void total() {
        counter.hit("/login");
        counter.hit("/search");
        counter.hit("/search");

        assertEquals(3, counter.total());
    }

    @Test
    @DisplayName("old hits leave each key's window exactly as in part 1")
    void expiryPerKey() {
        counter.hit("/login");
        clock.advance(Duration.ofSeconds(200));
        counter.hit("/search");
        clock.advance(Duration.ofSeconds(100));

        assertEquals(0, counter.count("/login"));
        assertEquals(1, counter.count("/search"));
        assertEquals(1, counter.total());
    }

    @Test
    @DisplayName("a key can be any type with equals and hashCode")
    void anyKeyType() {
        KeyedHitCounter<Integer> byUser = new KeyedHitCounter<>(clock);

        byUser.hit(42);
        byUser.hit(42);

        assertEquals(2, byUser.count(42));
    }
}
