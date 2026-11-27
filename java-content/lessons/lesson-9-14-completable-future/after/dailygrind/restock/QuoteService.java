package dailygrind.restock;

import java.util.Objects;
import java.util.Optional;
import java.util.concurrent.CompletableFuture;

/** Asks the roaster for quotes without blocking. A quote that fails becomes an empty Optional. */
public final class QuoteService {
    private final Roaster roaster;

    public QuoteService(Roaster roaster) {
        this.roaster = Objects.requireNonNull(roaster, "roaster");
    }

    public CompletableFuture<Optional<Quote>> quote(String bean, int kilos) {
        return roaster.quote(bean, kilos)
                .thenApply(Optional::of)
                .exceptionally(failed -> Optional.empty());
    }
}
