package dailygrind.restock;

import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.concurrent.CompletableFuture;

/** Plans the morning order: asks for every bean's quote at once and waits for none of them. */
public final class RestockJob {
    private static final int KILOS = 5;

    private final QuoteService quotes;

    public RestockJob(QuoteService quotes) {
        this.quotes = Objects.requireNonNull(quotes, "quotes");
    }

    public CompletableFuture<List<String>> plan(List<String> beans) {
        List<CompletableFuture<String>> lines = beans.stream().map(this::line).toList();
        return CompletableFuture.allOf(lines.toArray(new CompletableFuture<?>[0]))
                .thenApply(allDone -> lines.stream().map(CompletableFuture::join).toList());
    }

    private CompletableFuture<String> line(String bean) {
        return quotes.quote(bean, KILOS).thenApply(quote -> describe(bean, quote));
    }

    private static String describe(String bean, Optional<Quote> quote) {
        return quote.map(found -> bean + ": " + found.priceCents() + " cents")
                .orElse(bean + ": no quote");
    }
}
