package kvstore;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("KeyValueStore.purgeExpired")
class PurgeExpiredTest {
    private final TestClock clock = new TestClock();

    @Test
    @DisplayName("purgeExpired removes every expired key and returns how many it removed")
    void removesExpiredKeys() {
        KeyValueStore store = new KeyValueStore(clock);
        store.set("ana", "1", Duration.ofMinutes(5));
        store.set("ben", "2", Duration.ofMinutes(10));
        store.set("cy", "3");
        clock.advance(Duration.ofMinutes(10));

        assertEquals(2, store.purgeExpired());
        assertEquals(Optional.of("3"), store.get("cy"));
    }

    @Test
    @DisplayName("purgeExpired returns zero when nothing has expired")
    void nothingToPurge() {
        KeyValueStore store = new KeyValueStore(clock);
        store.set("ana", "1", Duration.ofMinutes(5));

        assertEquals(0, store.purgeExpired());
    }

    /** A clock that stands still until the test moves it. */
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
