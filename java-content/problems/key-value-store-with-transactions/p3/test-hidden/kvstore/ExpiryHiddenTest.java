package kvstore;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("KeyValueStore time to live, hidden cases")
class ExpiryHiddenTest {
    private static final Duration FIVE_MINUTES = Duration.ofMinutes(5);

    private final TestClock clock = new TestClock();

    @Test
    @DisplayName("a key is still readable one nanosecond before it expires")
    void readableJustBeforeExpiry() {
        KeyValueStore store = new KeyValueStore(clock);
        store.set("ana", "1", FIVE_MINUTES);

        clock.advance(FIVE_MINUTES.minusNanos(1));

        assertEquals(Optional.of("1"), store.get("ana"));
    }

    @Test
    @DisplayName("a zero time to live is rejected")
    void zeroTimeToLive() {
        KeyValueStore store = new KeyValueStore(clock);

        assertThrows(IllegalArgumentException.class, () -> store.set("ana", "1", Duration.ZERO));
    }

    @Test
    @DisplayName("a negative time to live is rejected")
    void negativeTimeToLive() {
        KeyValueStore store = new KeyValueStore(clock);

        assertThrows(
                IllegalArgumentException.class,
                () -> store.set("ana", "1", Duration.ofSeconds(-1)));
    }

    @Test
    @DisplayName("a null time to live is rejected")
    void nullTimeToLive() {
        KeyValueStore store = new KeyValueStore(clock);

        assertThrows(NullPointerException.class, () -> store.set("ana", "1", null));
    }

    @Test
    @DisplayName("a null clock is rejected")
    void nullClock() {
        assertThrows(NullPointerException.class, () -> new KeyValueStore(null));
    }

    @Test
    @DisplayName("deleting an expired key returns false")
    void deletingExpiredKey() {
        KeyValueStore store = new KeyValueStore(clock);
        store.set("ana", "1", FIVE_MINUTES);
        clock.advance(FIVE_MINUTES);

        assertFalse(store.delete("ana"));
    }

    @Test
    @DisplayName("an expired key can be set again")
    void expiredKeyCanBeSetAgain() {
        KeyValueStore store = new KeyValueStore(clock);
        store.set("ana", "1", FIVE_MINUTES);
        clock.advance(FIVE_MINUTES);

        store.set("ana", "2");

        assertEquals(Optional.of("2"), store.get("ana"));
    }

    @Test
    @DisplayName("a rollback brings back an old time to live even if it passed in the meantime")
    void rollbackRestoresAnExpiryThatHasPassed() {
        KeyValueStore store = new KeyValueStore(clock);
        store.set("ana", "1", FIVE_MINUTES);
        store.begin();
        store.set("ana", "2");
        clock.advance(Duration.ofMinutes(6));

        store.rollback();

        assertEquals(Optional.empty(), store.get("ana"), "the old entry expired at 09:05");
    }

    @Test
    @DisplayName("a commit keeps a key's time to live")
    void commitKeepsTimeToLive() {
        KeyValueStore store = new KeyValueStore(clock);
        store.begin();
        store.set("ana", "1", FIVE_MINUTES);
        store.commit();

        clock.advance(FIVE_MINUTES);

        assertEquals(Optional.empty(), store.get("ana"));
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
