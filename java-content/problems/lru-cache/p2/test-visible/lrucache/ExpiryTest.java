package lrucache;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("LruCache time to live")
class ExpiryTest {
    private static final Duration TEN_MINUTES = Duration.ofMinutes(10);

    private final TestClock clock = new TestClock();

    @Test
    @DisplayName("an entry with a time to live is returned before it expires")
    void liveBeforeItExpires() {
        LruCache<String, Integer> cache = new LruCache<>(2, clock);
        cache.put("ana", 1, TEN_MINUTES);

        clock.advance(Duration.ofMinutes(9));

        assertEquals(Optional.of(1), cache.get("ana"));
    }

    @Test
    @DisplayName("an entry is gone once its time to live has passed")
    void goneOnceItExpires() {
        LruCache<String, Integer> cache = new LruCache<>(2, clock);
        cache.put("ana", 1, TEN_MINUTES);

        clock.advance(TEN_MINUTES);

        assertEquals(Optional.empty(), cache.get("ana"));
    }

    @Test
    @DisplayName("an entry without a time to live never expires")
    void noTimeToLiveNeverExpires() {
        LruCache<String, Integer> cache = new LruCache<>(2, clock);
        cache.put("ana", 1);

        clock.advance(Duration.ofDays(365));

        assertEquals(Optional.of(1), cache.get("ana"));
    }

    @Test
    @DisplayName("putting a key again restarts its time to live")
    void putRestartsTheTimeToLive() {
        LruCache<String, Integer> cache = new LruCache<>(2, clock);
        cache.put("ana", 1, TEN_MINUTES);
        clock.advance(Duration.ofMinutes(8));
        cache.put("ana", 2, TEN_MINUTES);

        clock.advance(Duration.ofMinutes(8));

        assertEquals(Optional.of(2), cache.get("ana"));
    }

    @Test
    @DisplayName("an expired entry still counts toward size until a get finds it")
    void expiredEntryCountsUntilFound() {
        LruCache<String, Integer> cache = new LruCache<>(2, clock);
        cache.put("ana", 1, TEN_MINUTES);
        cache.put("ben", 2);
        clock.advance(TEN_MINUTES);
        int sizeBeforeGet = cache.size();

        cache.get("ana");

        assertEquals(2, sizeBeforeGet, "nothing has removed ana yet");
        assertEquals(1, cache.size(), "the get found ana expired and removed it");
    }

    @Test
    @DisplayName("purgeExpired removes every expired entry and returns how many it removed")
    void purgeExpiredRemovesExpiredEntries() {
        LruCache<String, Integer> cache = new LruCache<>(3, clock);
        cache.put("ana", 1, Duration.ofMinutes(5));
        cache.put("ben", 2, TEN_MINUTES);
        cache.put("cara", 3);
        clock.advance(TEN_MINUTES);

        int purged = cache.purgeExpired();

        assertEquals(2, purged);
        assertEquals(List.of("cara"), cache.keys());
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
