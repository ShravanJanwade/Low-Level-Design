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

@DisplayName("KeyValueStore time to live")
class ExpiryTest {
    private static final Duration THIRTY_MINUTES = Duration.ofMinutes(30);

    private final TestClock clock = new TestClock();

    @Test
    @DisplayName("a key with a time to live can be read until it expires")
    void readableUntilItExpires() {
        KeyValueStore store = new KeyValueStore(clock);
        store.set("session", "s-81", THIRTY_MINUTES);

        clock.advance(Duration.ofMinutes(29));

        assertEquals(Optional.of("s-81"), store.get("session"));
    }

    @Test
    @DisplayName("a key is gone once its time to live has passed")
    void goneOnceItExpires() {
        KeyValueStore store = new KeyValueStore(clock);
        store.set("session", "s-81", THIRTY_MINUTES);

        clock.advance(THIRTY_MINUTES);

        assertEquals(Optional.empty(), store.get("session"));
    }

    @Test
    @DisplayName("setting a key again without a time to live keeps it for good")
    void setWithoutTimeToLiveKeepsIt() {
        KeyValueStore store = new KeyValueStore(clock);
        store.set("session", "s-81", THIRTY_MINUTES);
        store.set("session", "s-82");

        clock.advance(Duration.ofDays(1));

        assertEquals(Optional.of("s-82"), store.get("session"));
    }

    @Test
    @DisplayName("a rollback restores a key's old value and its old time to live")
    void rollbackRestoresValueAndTimeToLive() {
        KeyValueStore store = new KeyValueStore(clock);
        store.set("session", "s-81", THIRTY_MINUTES);
        store.begin();
        store.set("session", "s-82");
        store.rollback();

        clock.advance(THIRTY_MINUTES);

        assertEquals(Optional.empty(), store.get("session"), "s-81 still expires at 09:30");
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
