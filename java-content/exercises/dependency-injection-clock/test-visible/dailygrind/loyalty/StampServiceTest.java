package dailygrind.loyalty;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.junit.jupiter.api.Assertions.fail;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("StampService with a fixed clock and a fake repository")
class StampServiceTest {
    private static final Instant NOW = Instant.parse("2026-03-31T10:00:00Z");
    private static final Clock FIXED = Clock.fixed(NOW, ZoneOffset.UTC);

    @Test
    @DisplayName("addStamp records the time from the injected clock")
    void stampsUseTheInjectedClock() {
        FakeStamps fake = new FakeStamps();
        serviceWith(fake, FIXED).addStamp("Ana");
        assertEquals(List.of(new Stamp("Ana", NOW)), fake.saved);
    }

    @Test
    @DisplayName("five stamps from yesterday earn a free drink")
    void fiveRecentStampsEarnADrink() {
        FakeStamps fake = FakeStamps.of("Ana", NOW.minus(Duration.ofDays(1)), 5);
        assertTrue(serviceWith(fake, FIXED).freeDrinkDue("Ana"));
    }

    @Test
    @DisplayName("stamps older than 30 days do not count")
    void oldStampsExpire() {
        FakeStamps fake = FakeStamps.of("Ana", NOW.minus(Duration.ofDays(31)), 5);
        StampService service = serviceWith(fake, FIXED);
        assertEquals(0, service.liveStamps("Ana"));
        assertFalse(service.freeDrinkDue("Ana"));
    }

    /** A test double: it keeps stamps in a list, so the tests need no database. */
    static final class FakeStamps implements StampRepository {
        final List<Stamp> saved = new ArrayList<>();

        static FakeStamps of(String customer, Instant earnedAt, int count) {
            FakeStamps fake = new FakeStamps();
            for (int i = 0; i < count; i++) {
                fake.save(new Stamp(customer, earnedAt));
            }
            return fake;
        }

        @Override
        public void save(Stamp stamp) {
            saved.add(stamp);
        }

        @Override
        public List<Stamp> findByCustomer(String customer) {
            return saved.stream().filter(stamp -> stamp.customer().equals(customer)).toList();
        }
    }

    /** Creates StampService through its injecting constructor, so this compiles before it exists. */
    private static StampService serviceWith(StampRepository repository, Clock clock) {
        try {
            return StampService.class.getConstructor(StampRepository.class, Clock.class).newInstance(repository, clock);
        } catch (NoSuchMethodException e) {
            return fail("Give StampService a public constructor that takes a StampRepository and a Clock");
        } catch (ReflectiveOperationException e) {
            return fail("StampService's constructor threw " + e.getCause());
        }
    }
}
