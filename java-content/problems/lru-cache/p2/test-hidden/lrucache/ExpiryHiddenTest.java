package lrucache;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("LruCache time to live, hidden cases")
class ExpiryHiddenTest {
    private static final Duration FIVE_MINUTES = Duration.ofMinutes(5);

    private final TestClock clock = new TestClock();

    @Test
    @DisplayName("an entry is still readable one nanosecond before it expires")
    void readableJustBeforeExpiry() {
        LruCache<String, Integer> cache = new LruCache<>(2, clock);
        cache.put("ana", 1, FIVE_MINUTES);

        clock.advance(FIVE_MINUTES.minusNanos(1));

        assertEquals(Optional.of(1), cache.get("ana"));
    }

    @Test
    @DisplayName("a zero time to live is rejected")
    void zeroTimeToLive() {
        LruCache<String, Integer> cache = new LruCache<>(2, clock);

        assertThrows(IllegalArgumentException.class, () -> cache.put("ana", 1, Duration.ZERO));
    }

    @Test
    @DisplayName("a negative time to live is rejected")
    void negativeTimeToLive() {
        LruCache<String, Integer> cache = new LruCache<>(2, clock);

        assertThrows(
                IllegalArgumentException.class,
                () -> cache.put("ana", 1, Duration.ofSeconds(-1)));
    }

    @Test
    @DisplayName("a null time to live is rejected")
    void nullTimeToLive() {
        LruCache<String, Integer> cache = new LruCache<>(2, clock);

        assertThrows(NullPointerException.class, () -> cache.put("ana", 1, null));
    }

    @Test
    @DisplayName("a null clock is rejected")
    void nullClock() {
        assertThrows(NullPointerException.class, () -> new LruCache<String, Integer>(2, null));
    }

    @Test
    @DisplayName("put without a time to live clears an earlier one")
    void putWithoutTimeToLiveClearsIt() {
        LruCache<String, Integer> cache = new LruCache<>(2, clock);
        cache.put("ana", 1, FIVE_MINUTES);
        cache.put("ana", 2);

        clock.advance(Duration.ofDays(1));

        assertEquals(Optional.of(2), cache.get("ana"));
    }

    @Test
    @DisplayName("putting an expired key again stores a fresh entry")
    void expiredKeyCanBeStoredAgain() {
        LruCache<String, Integer> cache = new LruCache<>(2, clock);
        cache.put("ana", 1, FIVE_MINUTES);
        clock.advance(Duration.ofMinutes(6));

        cache.put("ana", 2, FIVE_MINUTES);

        assertEquals(Optional.of(2), cache.get("ana"));
        assertEquals(1, cache.size());
    }

    @Test
    @DisplayName("a get that finds an expired entry frees its slot without evicting a live one")
    void lazyRemovalFreesASlot() {
        LruCache<String, Integer> cache = new LruCache<>(2, clock);
        cache.put("ana", 1, FIVE_MINUTES);
        cache.put("ben", 2);
        clock.advance(Duration.ofMinutes(6));
        cache.get("ana");

        cache.put("cara", 3);

        assertEquals(List.of("cara", "ben"), cache.keys());
    }

    @Test
    @DisplayName("a full cache evicts the least recently used entry, even if a newer one expired")
    void evictionFollowsRecencyNotExpiry() {
        LruCache<String, Integer> cache = new LruCache<>(2, clock);
        cache.put("ana", 1);
        cache.put("ben", 2, FIVE_MINUTES);
        clock.advance(Duration.ofMinutes(6));

        cache.put("cara", 3);

        assertEquals(
                List.of("cara", "ben"), cache.keys(), "ben has expired but still holds a slot");
    }

    @Test
    @DisplayName("keys still lists an expired entry until something removes it")
    void keysListsExpiredEntries() {
        LruCache<String, Integer> cache = new LruCache<>(2, clock);
        cache.put("ana", 1, FIVE_MINUTES);

        clock.advance(Duration.ofMinutes(6));

        assertEquals(List.of("ana"), cache.keys());
    }

    @Test
    @DisplayName("purgeExpired keeps the live entries in recency order")
    void purgeKeepsRecencyOrder() {
        LruCache<String, Integer> cache = new LruCache<>(3, clock);
        cache.put("ana", 1);
        cache.put("ben", 2, FIVE_MINUTES);
        cache.put("cara", 3);
        cache.get("ana");
        clock.advance(Duration.ofMinutes(6));

        cache.purgeExpired();

        assertEquals(List.of("ana", "cara"), cache.keys());
    }

    @Test
    @DisplayName("purgeExpired returns zero when nothing has expired")
    void purgeWithNothingExpired() {
        LruCache<String, Integer> cache = new LruCache<>(2, clock);
        cache.put("ana", 1, FIVE_MINUTES);

        assertEquals(0, cache.purgeExpired());
    }

    /** A clock that stands still until the test moves it forward. */
    static final class TestClock extends Clock {
        private volatile Instant now = Instant.parse("2026-01-05T09:00:00Z");

        void advance(Duration duration) {
            now = now.plus(duration);
        }

        @Override
        public Instant instant() {
            return now;
        }

        @Override
        public ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            throw new UnsupportedOperationException("the test clock runs on UTC");
        }
    }
}
