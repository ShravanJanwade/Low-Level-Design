package dailygrind.sourcing;

import java.util.Objects;
import java.util.concurrent.CompletableFuture;

/** A roaster that always gives the same answer, for the demo. */
public record FixedRoaster(String name, CompletableFuture<Long> answer) implements Roaster {
    public FixedRoaster {
        Objects.requireNonNull(name, "name");
        Objects.requireNonNull(answer, "answer");
    }

    @Override
    public CompletableFuture<Long> priceCents(String bean, int kilos) {
        return answer;
    }
}
