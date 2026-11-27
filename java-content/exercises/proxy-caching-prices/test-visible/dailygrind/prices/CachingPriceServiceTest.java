package dailygrind.prices;

import static org.junit.jupiter.api.Assertions.assertEquals;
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

@DisplayName("CachingPriceService")
class CachingPriceServiceTest {
    private static final Duration TEN_MINUTES = Duration.ofMinutes(10);

    private final CountingPrices supplier = new CountingPrices();
    private final TestClock clock = new TestClock();

    @Test
    @DisplayName("the first request for an item asks the supplier")
    void firstRequestAsksSupplier() {
        PriceService prices = caching(supplier, clock, TEN_MINUTES);
        assertEquals(450, prices.priceCents("latte"));
        assertEquals(1, supplier.calls);
    }

    @Test
    @DisplayName("a repeat request comes from the cache")
    void repeatRequestIsAHit() {
        PriceService prices = caching(supplier, clock, TEN_MINUTES);
        prices.priceCents("latte");
        prices.priceCents("latte");
        assertEquals(1, supplier.calls);
    }

    @Test
    @DisplayName("each item is cached on its own")
    void itemsAreCachedSeparately() {
        PriceService prices = caching(supplier, clock, TEN_MINUTES);
        prices.priceCents("latte");
        prices.priceCents("mocha");
        prices.priceCents("latte");
        assertEquals(2, supplier.calls);
    }

    @Test
    @DisplayName("a price older than its time to live is fetched again")
    void stalePriceIsFetchedAgain() {
        PriceService prices = caching(supplier, clock, TEN_MINUTES);
        prices.priceCents("latte");
        clock.advance(Duration.ofMinutes(11));
        prices.priceCents("latte");
        assertEquals(2, supplier.calls);
    }

    @Test
    @DisplayName("a price younger than its time to live is still a hit")
    void freshPriceIsAHit() {
        PriceService prices = caching(supplier, clock, TEN_MINUTES);
        prices.priceCents("latte");
        clock.advance(Duration.ofMinutes(9));
        prices.priceCents("latte");
        assertEquals(1, supplier.calls);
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
    static PriceService caching(PriceService supplier, Clock clock, Duration timeToLive) {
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
