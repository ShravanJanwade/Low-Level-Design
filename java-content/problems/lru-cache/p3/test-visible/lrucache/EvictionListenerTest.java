package lrucache;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("LruCache eviction listener")
class EvictionListenerTest {
    private final TestClock clock = new TestClock();
    private final List<String> heard = new ArrayList<>();
    private final EvictionListener<String, Integer> listener =
            (key, value, cause) -> heard.add(key + "=" + value + " " + cause);

    @Test
    @DisplayName("the listener hears about an entry evicted to make room")
    void hearsCapacityEviction() {
        LruCache<String, Integer> cache = new LruCache<>(2, clock, listener);
        cache.put("ana", 1);
        cache.put("ben", 2);

        cache.put("cara", 3);

        assertEquals(List.of("ana=1 CAPACITY"), heard);
    }

    @Test
    @DisplayName("the listener hears about an entry that expired")
    void hearsExpiredEntry() {
        LruCache<String, Integer> cache = new LruCache<>(2, clock, listener);
        cache.put("ana", 1, Duration.ofMinutes(5));
        clock.advance(Duration.ofMinutes(5));

        cache.get("ana");

        assertEquals(List.of("ana=1 EXPIRED"), heard);
    }

    @Test
    @DisplayName("replacing a value is not an eviction")
    void replacingIsNotAnEviction() {
        LruCache<String, Integer> cache = new LruCache<>(2, clock, listener);
        cache.put("ana", 1);

        cache.put("ana", 2);

        assertEquals(List.of(), heard);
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
