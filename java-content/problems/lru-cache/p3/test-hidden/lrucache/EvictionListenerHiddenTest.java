package lrucache;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("LruCache eviction listener, hidden cases")
class EvictionListenerHiddenTest {
    private static final Duration FIVE_MINUTES = Duration.ofMinutes(5);

    private final TestClock clock = new TestClock();
    private final List<String> heard = new ArrayList<>();
    private final EvictionListener<String, Integer> listener =
            (key, value, cause) -> heard.add(key + "=" + value + " " + cause);

    @Test
    @DisplayName("a null listener is rejected")
    void nullListener() {
        assertThrows(
                NullPointerException.class, () -> new LruCache<String, Integer>(2, clock, null));
    }

    @Test
    @DisplayName("an expired entry evicted to make room is reported as expired")
    void expiredEldestIsReportedAsExpired() {
        LruCache<String, Integer> cache = new LruCache<>(1, clock, listener);
        cache.put("ana", 1, FIVE_MINUTES);
        clock.advance(FIVE_MINUTES);

        cache.put("ben", 2);

        assertEquals(List.of("ana=1 EXPIRED"), heard);
    }

    @Test
    @DisplayName("purgeExpired reports every entry it removes")
    void purgeReportsEachEntry() {
        LruCache<String, Integer> cache = new LruCache<>(3, clock, listener);
        cache.put("ana", 1, FIVE_MINUTES);
        cache.put("ben", 2, FIVE_MINUTES);
        cache.put("cara", 3);
        clock.advance(FIVE_MINUTES);

        cache.purgeExpired();

        assertEquals(List.of("ana=1 EXPIRED", "ben=2 EXPIRED"), heard.stream().sorted().toList());
    }

    @Test
    @DisplayName("putting a key whose entry expired reports the old entry as expired")
    void putOverExpiredEntryReportsIt() {
        LruCache<String, Integer> cache = new LruCache<>(2, clock, listener);
        cache.put("ana", 1, FIVE_MINUTES);
        clock.advance(FIVE_MINUTES);

        cache.put("ana", 2);

        assertEquals(List.of("ana=1 EXPIRED"), heard);
    }

    @Test
    @DisplayName("a listener that throws leaves the cache consistent")
    void throwingListenerLeavesCacheConsistent() {
        EvictionListener<String, Integer> failing =
                (key, value, cause) -> {
                    throw new IllegalStateException("the listener failed");
                };
        LruCache<String, Integer> cache = new LruCache<>(1, clock, failing);
        cache.put("ana", 1);

        assertThrows(IllegalStateException.class, () -> cache.put("ben", 2));
        assertEquals(List.of("ben"), cache.keys());
    }

    @Test
    @DisplayName("one listener typed for Object can serve a cache of any types")
    void listenerForObjectServesAnyCache() {
        EvictionListener<Object, Object> anything =
                (key, value, cause) -> heard.add(key + " " + cause);
        LruCache<String, Integer> cache = new LruCache<>(1, clock, anything);
        cache.put("ana", 1);

        cache.put("ben", 2);

        assertEquals(List.of("ana CAPACITY"), heard);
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
