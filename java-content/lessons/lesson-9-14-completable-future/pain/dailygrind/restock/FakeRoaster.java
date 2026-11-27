package dailygrind.restock;

import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.Future;

/** A pretend roaster that answers at once, so the demo prints the same lines on every run. */
public final class FakeRoaster implements Roaster {
    private static final Map<String, Long> CENTS_PER_KILO =
            Map.of("ethiopia", 2_400L, "colombia", 2_100L);

    private int ordersPlaced; // only the demo's main thread calls this roaster

    @Override
    public Future<Quote> quote(String bean, int kilos) {
        Long perKilo = CENTS_PER_KILO.get(bean);
        if (perKilo == null) {
            return CompletableFuture.failedFuture(new IllegalArgumentException("no " + bean));
        }
        return CompletableFuture.completedFuture(new Quote(bean, kilos, perKilo * kilos));
    }

    @Override
    public Future<String> order(Quote quote) {
        ordersPlaced++;
        return CompletableFuture.completedFuture("order #" + ordersPlaced);
    }

    public int ordersPlaced() {
        return ordersPlaced;
    }
}
