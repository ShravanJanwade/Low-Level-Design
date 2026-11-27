package dailygrind.restock;

import java.util.Locale;
import java.util.Map;
import java.util.concurrent.CompletableFuture;

/** A pretend roaster that answers on another thread, except for Kenya, which never answers. */
public final class FakeRoaster implements Roaster {
    private static final Map<String, Long> CENTS_PER_KILO =
            Map.of("ethiopia", 2_400L, "colombia", 2_100L);

    @Override
    public CompletableFuture<Quote> quote(String bean, int kilos) {
        if (bean.equals("kenya")) {
            return new CompletableFuture<>(); // the Kenya roaster is having a slow morning
        }
        return CompletableFuture.supplyAsync(() -> priceFor(bean, kilos));
    }

    @Override
    public CompletableFuture<String> order(Quote quote) {
        String id = quote.bean().substring(0, 3).toUpperCase(Locale.ROOT) + "-" + quote.kilos();
        String line = "order " + id + " for " + quote.priceCents() + " cents";
        return CompletableFuture.supplyAsync(() -> line);
    }

    private static Quote priceFor(String bean, int kilos) {
        Long perKilo = CENTS_PER_KILO.get(bean);
        if (perKilo == null) {
            throw new IllegalArgumentException("no " + bean + " today");
        }
        return new Quote(bean, kilos, perKilo * kilos);
    }
}
