package dailygrind.prices;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.fail;

import java.lang.reflect.InvocationTargetException;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.HashMap;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("CachingPriceService, hidden cases")
class CachingPriceServiceHiddenTest {
    private static final Duration TEN_MINUTES = Duration.ofMinutes(10);

    private final CountingPrices supplier = new CountingPrices();
    private final TestClock clock = new TestClock();

    @Test
    @DisplayName("a price exactly as old as its time to live is fetched again")
    void expiresAtTheBoundary() {
        PriceService prices = caching(supplier, clock, TEN_MINUTES);
        prices.priceCents("latte");
        clock.advance(TEN_MINUTES);
        prices.priceCents("latte");
        assertEquals(2, supplier.calls);
    }

    @Test
    @DisplayName("a price fetched again replaces the old one")
    void newPriceReplacesOld() {
        PriceService prices = caching(supplier, clock, TEN_MINUTES);
        prices.priceCents("latte");
        supplier.prices.put("latte", 500L);
        clock.advance(Duration.ofMinutes(11));
        assertEquals(500, prices.priceCents("latte"));
    }

    @Test
    @DisplayName("the time to live counts from the latest fetch")
    void timeToLiveRestartsOnFetch() {
        PriceService prices = caching(supplier, clock, TEN_MINUTES);
        prices.priceCents("latte");
        clock.advance(Duration.ofMinutes(11));
        prices.priceCents("latte");
        clock.advance(Duration.ofMinutes(9));
        prices.priceCents("latte");
        assertEquals(2, supplier.calls);
    }

    @Test
    @DisplayName("an unknown item is not cached, so the next request asks again")
    void failuresAreNotCached() {
        PriceService prices = caching(supplier, clock, TEN_MINUTES);
        assertThrows(UnknownItemException.class, () -> prices.priceCents("chai"));
        assertThrows(UnknownItemException.class, () -> prices.priceCents("chai"));
        assertEquals(2, supplier.calls);
    }

    @Test
    @DisplayName("the proxy refuses a missing supplier, clock or time to live")
    void rejectsMissingParts() {
        assertThrows(NullPointerException.class, () -> caching(null, clock, TEN_MINUTES));
        assertThrows(NullPointerException.class, () -> caching(supplier, null, TEN_MINUTES));
        assertThrows(NullPointerException.class, () -> caching(supplier, clock, null));
    }

    @Test
    @DisplayName("a time to live of zero is rejected")
    void rejectsZeroTimeToLive() {
        assertThrows(IllegalArgumentException.class, () -> caching(supplier, clock, Duration.ZERO));
    }

    /** A fast stand-in for the supplier that counts the calls reaching it. */
    static final class CountingPrices implements PriceService {
        final Map<String, Long> prices = new HashMap<>(Map.of("latte", 450L, "mocha", 480L));
        int calls;

        @Override
        public long priceCents(String item) {
            calls++;
            Long price = prices.get(item);
            if (price == null) {
                throw new UnknownItemException(item);
            }
            return price;
        }
    }

    /** A clock the test moves forward by hand, so no test ever sleeps. */
    static final class TestClock extends Clock {
        private Instant now = Instant.parse("2026-03-02T07:00:00Z");

        void advance(Duration duration) {
            now = now.plus(duration);
        }

        @Override
        public ZoneId getZone() {
            return ZoneOffset.UTC;
        }

        @Override
        public Clock withZone(ZoneId zone) {
            return this;
        }

        @Override
        public Instant instant() {
            return now;
        }
    }

    /** Creates your CachingPriceService by name, so these tests compile before the class exists. */
    private static PriceService caching(PriceService supplier, Clock clock, Duration timeToLive) {
        try {
            Object proxy = Class.forName("dailygrind.prices.CachingPriceService")
                    .getConstructor(PriceService.class, Clock.class, Duration.class)
                    .newInstance(supplier, clock, timeToLive);
            if (proxy instanceof PriceService prices) {
                return prices;
            }
            return fail("CachingPriceService must implement PriceService");
        } catch (ClassNotFoundException e) {
            return fail("Create a class named CachingPriceService in the dailygrind.prices package");
        } catch (NoSuchMethodException e) {
            return fail("CachingPriceService needs a public constructor (PriceService supplier, Clock clock, Duration timeToLive)");
        } catch (InvocationTargetException e) {
            if (e.getCause() instanceof RuntimeException problem) {
                throw problem;
            }
            return fail("CachingPriceService's constructor failed", e.getCause());
        } catch (ReflectiveOperationException e) {
            return fail("CachingPriceService could not be created: " + e);
        }
    }
}
