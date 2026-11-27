package dailygrind.sourcing;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Duration;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("BestPrice")
class BestPriceTest {
    private static final Duration DEADLINE = Duration.ofMillis(50);
    private static final Optional<Quote> RIVERSIDE = Optional.of(new Quote("Riverside", 11_500));

    @Test
    @DisplayName("picks the lowest price among three roasters")
    void picksLowestPrice() throws Exception {
        List<Roaster> roasters =
                List.of(
                        answers("Hilltop", 12_000),
                        answers("Riverside", 11_500),
                        answers("Bean Barn", 12_400));

        assertEquals(RIVERSIDE, best(roasters));
    }

    @Test
    @DisplayName("asks every roaster before any of them has answered")
    void asksAllAtOnce() throws Exception {
        ManualRoaster hilltop = new ManualRoaster("Hilltop");
        ManualRoaster riverside = new ManualRoaster("Riverside");
        ManualRoaster beanBarn = new ManualRoaster("Bean Barn");
        List<Roaster> roasters = List.of(hilltop, riverside, beanBarn);

        CompletableFuture<Optional<Quote>> best =
                new BestPrice(roasters, Duration.ofSeconds(5)).bestQuote("ethiopia", 5);
        int asked = hilltop.asked() + riverside.asked() + beanBarn.asked();
        hilltop.answer(12_000);
        riverside.answer(11_500);
        beanBarn.answer(12_400);

        assertEquals(3, asked, "Ask all three roasters at once, not one after another");
        assertEquals(RIVERSIDE, best.get(2, TimeUnit.SECONDS));
    }

    @Test
    @DisplayName("leaves out a roaster whose quote fails")
    void leavesOutFailure() throws Exception {
        List<Roaster> roasters =
                List.of(
                        answers("Hilltop", 12_000),
                        fails("Bean Barn"),
                        answers("Riverside", 11_500));

        assertEquals(RIVERSIDE, best(roasters));
    }

    @Test
    @DisplayName("leaves out a roaster that does not answer before the deadline")
    void leavesOutSlowRoaster() throws Exception {
        List<Roaster> roasters =
                List.of(
                        answers("Hilltop", 12_000),
                        silent("Slowpoke"),
                        answers("Riverside", 11_500));

        assertEquals(RIVERSIDE, best(roasters));
    }

    @Test
    @DisplayName("is empty when no roaster answers")
    void emptyWhenNobodyAnswers() throws Exception {
        List<Roaster> roasters = List.of(fails("Hilltop"), silent("Slowpoke"));

        assertTrue(best(roasters).isEmpty());
    }

    /** Waits at most a second for the answer, so a stuck lookup fails instead of hanging. */
    static Optional<Quote> best(List<Roaster> roasters)
            throws InterruptedException, ExecutionException, TimeoutException {
        return new BestPrice(roasters, DEADLINE).bestQuote("ethiopia", 5).get(1, TimeUnit.SECONDS);
    }

    static Roaster answers(String name, long cents) {
        return new FixedRoaster(name, CompletableFuture.completedFuture(cents));
    }

    static Roaster fails(String name) {
        IllegalStateException offline = new IllegalStateException(name + " is offline");
        return new FixedRoaster(name, CompletableFuture.failedFuture(offline));
    }

    static Roaster silent(String name) {
        return new FixedRoaster(name, new CompletableFuture<>());
    }

    /** A roaster whose answer the test gives by hand. It counts how often it was asked. */
    static final class ManualRoaster implements Roaster {
        private final String name;
        private final CompletableFuture<Long> answer = new CompletableFuture<>();
        private final AtomicInteger asked = new AtomicInteger();

        ManualRoaster(String name) {
            this.name = name;
        }

        @Override
        public String name() {
            return name;
        }

        @Override
        public CompletableFuture<Long> priceCents(String bean, int kilos) {
            asked.incrementAndGet();
            return answer;
        }

        void answer(long cents) {
            answer.complete(cents);
        }

        int asked() {
            return asked.get();
        }
    }
}
