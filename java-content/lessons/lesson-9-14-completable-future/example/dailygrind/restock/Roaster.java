package dailygrind.restock;

import java.util.concurrent.CompletableFuture;

/** A roaster's ordering service. Every call returns at once; its future completes later. */
public interface Roaster {
    CompletableFuture<Quote> quote(String bean, int kilos);

    CompletableFuture<String> order(Quote quote);
}
