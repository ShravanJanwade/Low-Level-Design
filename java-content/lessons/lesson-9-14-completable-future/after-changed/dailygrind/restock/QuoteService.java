package dailygrind.restock;

import java.util.Objects;
import java.util.Optional;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.TimeUnit;

/** Asks the roaster for quotes without blocking. A failed or late quote becomes empty. */
public final class QuoteService {
    private static final long LIMIT_MILLIS = 2_000;

    private final Roaster roaster;

    public QuoteService(Roaster roaster) {
        this.roaster = Objects.requireNonNull(roaster, "roaster");
    }

    public CompletableFuture<Optional<Quote>> quote(String bean, int kilos) {
        return roaster.quote(bean, kilos)
                .thenApply(Optional::of)
                .exceptionally(failed -> Optional.empty())
                .completeOnTimeout(Optional.empty(), LIMIT_MILLIS, TimeUnit.MILLISECONDS);
    }
}
