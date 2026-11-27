package dailygrind.restock;

import java.util.Objects;
import java.util.Optional;
import java.util.concurrent.CompletableFuture;

/** The manager's screen: today's price per kilo for one bean. */
public final class StockScreen {
    private final QuoteService quotes;

    public StockScreen(QuoteService quotes) {
        this.quotes = Objects.requireNonNull(quotes, "quotes");
    }

    public CompletableFuture<String> priceLine(String bean) {
        return quotes.quote(bean, 1).thenApply(quote -> line(bean, quote));
    }

    private static String line(String bean, Optional<Quote> quote) {
        return quote.map(found -> bean + ": " + found.priceCents() + " cents a kilo")
                .orElse(bean + ": no quote");
    }
}
