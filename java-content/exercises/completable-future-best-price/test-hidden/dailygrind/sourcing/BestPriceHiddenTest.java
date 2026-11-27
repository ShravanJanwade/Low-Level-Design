package dailygrind.sourcing;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTimeoutPreemptively;

import java.time.Duration;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("BestPrice, hidden cases")
class BestPriceHiddenTest {
    private static final Duration DEADLINE = Duration.ofMillis(50);

    @Test
    @DisplayName("returns its future at once, before any roaster has answered")
    void doesNotBlock() throws Exception {
        ManualRoaster hilltop = new ManualRoaster("Hilltop");
        ManualRoaster riverside = new ManualRoaster("Riverside");
        BestPrice finder = new BestPrice(List.of(hilltop, riverside), Duration.ofSeconds(5));

        CompletableFuture<Optional<Quote>> best =
                assertTimeoutPreemptively(
                        Duration.ofSeconds(1),
                        () -> finder.bestQuote("ethiopia", 5),
                        "bestQuote must hand back a future at once, not wait for the roasters");
        assertFalse(best.isDone(), "nobody has answered yet, so the future cannot be done");
        hilltop.answer(12_000);
        riverside.answer(11_500);

        assertEquals(Optional.of(new Quote("Riverside", 11_500)), best.get(1, TimeUnit.SECONDS));
    }

    @Test
    @DisplayName("keeps the earlier roaster in the list when two prices tie")
    void tieGoesToEarlierRoaster() throws Exception {
        List<Roaster> roasters =
                List.of(
                        answers("Hilltop", 12_000),
                        answers("Riverside", 11_500),
                        answers("Bean Barn", 11_500));
        BestPrice finder = new BestPrice(roasters, DEADLINE);

        Optional<Quote> best = finder.bestQuote("ethiopia", 5).get(1, TimeUnit.SECONDS);

        assertEquals(Optional.of(new Quote("Riverside", 11_500)), best);
    }

    @Test
    @DisplayName("leaves out a roaster that answers only after the deadline, even the cheapest")
    void lateAnswerIgnored() throws Exception {
        ManualRoaster bargain = new ManualRoaster("Bargain Beans");
        BestPrice finder = new BestPrice(List.of(answers("Hilltop", 12_000), bargain), DEADLINE);

        Optional<Quote> best = finder.bestQuote("ethiopia", 5).get(1, TimeUnit.SECONDS);
        bargain.answer(1_000);

        assertEquals(Optional.of(new Quote("Hilltop", 12_000)), best);
    }

    @Test
    @DisplayName("asks each roaster exactly once")
    void asksEachRoasterOnce() throws Exception {
        ManualRoaster hilltop = new ManualRoaster("Hilltop");
        ManualRoaster riverside = new ManualRoaster("Riverside");
        BestPrice finder = new BestPrice(List.of(hilltop, riverside), Duration.ofSeconds(5));

        CompletableFuture<Optional<Quote>> best = finder.bestQuote("ethiopia", 5);
        hilltop.answer(12_000);
        riverside.answer(11_500);
        best.get(1, TimeUnit.SECONDS);

        assertEquals(1, hilltop.asked());
        assertEquals(1, riverside.asked());
    }

    @Test
    @DisplayName("rejects an empty list of roasters")
    void rejectsNoRoasters() {
        assertThrows(IllegalArgumentException.class, () -> new BestPrice(List.of(), DEADLINE));
    }

    private static Roaster answers(String name, long cents) {
        return new FixedRoaster(name, CompletableFuture.completedFuture(cents));
    }

    /** A roaster whose answer the test gives by hand. It counts how often it was asked. */
    private static final class ManualRoaster implements Roaster {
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
