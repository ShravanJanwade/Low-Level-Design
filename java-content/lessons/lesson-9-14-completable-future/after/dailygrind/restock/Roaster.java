package dailygrind.restock;

import java.util.concurrent.CompletableFuture;

/** A roaster's price list. Each quote arrives later, through a CompletableFuture. */
public interface Roaster {
    CompletableFuture<Quote> quote(String bean, int kilos);
}
