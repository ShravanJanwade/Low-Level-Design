package dailygrind.sourcing;

import java.util.concurrent.CompletableFuture;

/** One roaster's price list. The price arrives later; the future may fail, or never complete. */
public interface Roaster {
    String name();

    CompletableFuture<Long> priceCents(String bean, int kilos);
}
