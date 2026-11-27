package dailygrind.sourcing;

import java.time.Duration;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.TimeUnit;

/** Finds the cheapest quote: asks every roaster at once, leaving out any that fail or are late. */
public final class BestPrice {
    private final List<Roaster> roasters;
    private final Duration timeout;

    public BestPrice(List<Roaster> roasters, Duration timeout) {
        this.roasters = List.copyOf(roasters);
        if (this.roasters.isEmpty()) {
            throw new IllegalArgumentException("Ask at least one roaster");
        }
        this.timeout = Objects.requireNonNull(timeout, "timeout");
    }

    /** The cheapest quote among the roasters that answer in time; empty if none does. */
    public CompletableFuture<Optional<Quote>> bestQuote(String bean, int kilos) {
        List<CompletableFuture<Optional<Quote>>> answers =
                roasters.stream().map(roaster -> ask(roaster, bean, kilos)).toList();
        return CompletableFuture.allOf(answers.toArray(new CompletableFuture<?>[0]))
                .thenApply(allDone -> cheapest(answers));
    }

    /** One roaster's answer: its quote, or empty if it fails or misses the deadline. */
    private CompletableFuture<Optional<Quote>> ask(Roaster roaster, String bean, int kilos) {
        return roaster.priceCents(bean, kilos)
                .thenApply(price -> Optional.of(new Quote(roaster.name(), price)))
                .completeOnTimeout(Optional.empty(), timeout.toMillis(), TimeUnit.MILLISECONDS)
                .exceptionally(failure -> Optional.empty());
    }

    /** Every answer is complete by now, so join() returns at once. A tie goes to the first. */
    private static Optional<Quote> cheapest(List<CompletableFuture<Optional<Quote>>> answers) {
        return answers.stream()
                .map(CompletableFuture::join)
                .flatMap(Optional::stream)
                .min(Comparator.comparingLong(Quote::priceCents));
    }
}
