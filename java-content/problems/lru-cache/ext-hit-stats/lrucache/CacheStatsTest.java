package lrucache;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("LruCache statistics")
class CacheStatsTest {
    @Test
    @DisplayName("stats count hits, misses and evictions")
    void countsHitsMissesAndEvictions() {
        LruCache<String, Integer> cache = new LruCache<>(1);
        cache.put("ana", 1);
        cache.get("ana");
        cache.get("ben");

        cache.put("ben", 2);

        assertEquals(new CacheStats(1, 1, 1), cache.stats());
    }

    @Test
    @DisplayName("a get that finds an expired entry counts as a miss")
    void expiredEntryIsAMiss() {
        TestClock clock = new TestClock();
        LruCache<String, Integer> cache = new LruCache<>(2, clock);
        cache.put("ana", 1, Duration.ofMinutes(5));
        clock.advance(Duration.ofMinutes(5));

        cache.get("ana");

        assertEquals(new CacheStats(0, 1, 1), cache.stats());
    }

    @Test
    @DisplayName("the hit ratio is hits divided by all lookups")
    void hitRatio() {
        assertEquals(0.75, new CacheStats(3, 1, 0).hitRatio());
    }

    @Test
    @DisplayName("the hit ratio is 1.0 before the first lookup")
    void hitRatioBeforeAnyLookup() {
        assertEquals(1.0, new CacheStats(0, 0, 0).hitRatio());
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
