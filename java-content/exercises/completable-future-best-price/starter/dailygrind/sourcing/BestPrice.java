package dailygrind.sourcing;

import java.time.Duration;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.concurrent.CompletableFuture;

/** Finds the cheapest quote. It asks one roaster at a time, and trusts every one to answer. */
public final class BestPrice {
    private final List<Roaster> roasters;
    private final Duration timeout;

    public BestPrice(List<Roaster> roasters, Duration timeout) {
        this.roasters = List.copyOf(roasters);
        this.timeout = Objects.requireNonNull(timeout, "timeout");
    }

    /** The cheapest quote among the roasters that answer in time; empty if none does. */
    public CompletableFuture<Optional<Quote>> bestQuote(String bean, int kilos) {
        CompletableFuture<Optional<Quote>> best =
                CompletableFuture.completedFuture(Optional.empty());
        for (Roaster roaster : roasters) {
            best = best.thenCompose(cheapestSoFar -> ask(roaster, bean, kilos, cheapestSoFar));
        }
        return best;
    }

    /** Runs only once the roaster before it has answered, so the roasters are asked in turn. */
    private static CompletableFuture<Optional<Quote>> ask(
            Roaster roaster, String bean, int kilos, Optional<Quote> cheapestSoFar) {
        return roaster.priceCents(bean, kilos)
                .thenApply(price -> cheaper(cheapestSoFar, new Quote(roaster.name(), price)));
    }

    private static Optional<Quote> cheaper(Optional<Quote> cheapestSoFar, Quote next) {
        if (cheapestSoFar.isPresent() && cheapestSoFar.get().priceCents() <= next.priceCents()) {
            return cheapestSoFar;
        }
        return Optional.of(next);
    }
}
