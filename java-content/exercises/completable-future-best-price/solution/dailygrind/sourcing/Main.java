package dailygrind.sourcing;

import java.time.Duration;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CompletionException;

/** Asks three roasters for 5 kg of Ethiopian beans; one of them is offline today. */
public class Main {
    public static void main(String[] args) {
        List<Roaster> roasters =
                List.of(
                        new FixedRoaster("Hilltop", CompletableFuture.completedFuture(12_000L)),
                        new FixedRoaster("Bean Barn", CompletableFuture.failedFuture(offline())),
                        new FixedRoaster("Riverside", CompletableFuture.completedFuture(11_500L)));
        BestPrice finder = new BestPrice(roasters, Duration.ofMillis(200));

        try {
            System.out.println(describe(finder.bestQuote("ethiopia", 5).join()));
        } catch (CompletionException failed) {
            System.out.println("The whole lookup failed: " + failed.getCause().getMessage());
        }
    }

    private static String describe(Optional<Quote> best) {
        return best.map(quote -> quote.roaster() + " is cheapest: " + quote.priceCents() + " cents")
                .orElse("No roaster answered");
    }

    private static IllegalStateException offline() {
        return new IllegalStateException("Bean Barn is offline");
    }
}
