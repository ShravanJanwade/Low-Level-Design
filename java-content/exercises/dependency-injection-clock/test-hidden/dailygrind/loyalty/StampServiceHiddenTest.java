package dailygrind.loyalty;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.InvocationTargetException;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("StampService, more cases")
class StampServiceHiddenTest {
    private static final Instant NOW = Instant.parse("2026-03-31T10:00:00Z");
    private static final Clock FIXED = Clock.fixed(NOW, ZoneOffset.UTC);

    @Test
    @DisplayName("a stamp exactly 30 days old still counts")
    void thirtyDaysStillCounts() {
        StampRepository stamps = stampsOf("Ana", NOW.minus(Duration.ofDays(30)), 1);
        assertEquals(1, construct(stamps, FIXED).liveStamps("Ana"));
    }

    @Test
    @DisplayName("four live stamps are not enough, whatever older ones there are")
    void fourLiveStampsAreNotEnough() {
        StampRepository stamps = stampsOf("Ana", NOW.minus(Duration.ofDays(2)), 4);
        stamps.save(new Stamp("Ana", NOW.minus(Duration.ofDays(40))));
        stamps.save(new Stamp("Ana", NOW.minus(Duration.ofDays(45))));
        assertFalse(construct(stamps, FIXED).freeDrinkDue("Ana"));
    }

    @Test
    @DisplayName("counts each customer's stamps separately")
    void countsEachCustomerSeparately() {
        StampRepository stamps = stampsOf("Ben", NOW, 5);
        assertEquals(0, construct(stamps, FIXED).liveStamps("Ana"));
    }

    @Test
    @DisplayName("stamps expire when the clock moves 31 days on")
    void stampsExpireAsTimePasses() {
        StampRepository stamps = stampsOf("Ana", NOW, 0);
        construct(stamps, FIXED).addStamp("Ana");
        Clock later = Clock.offset(FIXED, Duration.ofDays(31));
        assertEquals(0, construct(stamps, later).liveStamps("Ana"));
    }

    @Test
    @DisplayName("refuses to be created without a repository")
    void refusesAMissingRepository() {
        assertThrows(NullPointerException.class, () -> construct(null, FIXED));
    }

    @Test
    @DisplayName("refuses to be created without a clock")
    void refusesAMissingClock() {
        assertThrows(NullPointerException.class, () -> construct(stampsOf("Ana", NOW, 0), null));
    }

    private static StampRepository stampsOf(String customer, Instant earnedAt, int count) {
        List<Stamp> saved = new ArrayList<>();
        for (int i = 0; i < count; i++) {
            saved.add(new Stamp(customer, earnedAt));
        }
        return new StampRepository() {
            @Override
            public void save(Stamp stamp) {
                saved.add(stamp);
            }

            @Override
            public List<Stamp> findByCustomer(String name) {
                return saved.stream().filter(stamp -> stamp.customer().equals(name)).toList();
            }
        };
    }

    private static StampService construct(StampRepository repository, Clock clock) {
        try {
            return StampService.class.getConstructor(StampRepository.class, Clock.class).newInstance(repository, clock);
        } catch (InvocationTargetException e) {
            if (e.getCause() instanceof RuntimeException runtime) {
                throw runtime;
            }
            return fail("StampService's constructor threw " + e.getCause());
        } catch (ReflectiveOperationException e) {
            return fail("Give StampService a public constructor that takes a StampRepository and a Clock");
        }
    }
}
