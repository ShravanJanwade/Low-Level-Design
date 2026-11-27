package dailygrind.restock;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import java.util.concurrent.CompletableFuture;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Quotes")
class QuoteTest {
    private final QuoteService quotes = new QuoteService(QuoteTest::answer);

    /** Answers at once: a price for Ethiopian beans, a failure for anything else. */
    private static CompletableFuture<Quote> answer(String bean, int kilos) {
        if (bean.equals("ethiopia")) {
            return CompletableFuture.completedFuture(new Quote(bean, kilos, 2_400L * kilos));
        }
        return CompletableFuture.failedFuture(new IllegalArgumentException("no " + bean));
    }

    @Test
    @DisplayName("the morning plan lists each bean's quote, or says there is none")
    void morningPlan() {
        List<String> plan = new RestockJob(quotes).plan(List.of("ethiopia", "decaf")).join();

        assertEquals(List.of("ethiopia: 12000 cents", "decaf: no quote"), plan);
    }

    @Test
    @DisplayName("the stock screen shows the price per kilo")
    void screenShowsPrice() {
        String line = new StockScreen(quotes).priceLine("ethiopia").join();

        assertEquals("ethiopia: 2400 cents a kilo", line);
    }

    @Test
    @DisplayName("the stock screen says when there is no quote")
    void screenShowsMissingQuote() {
        String line = new StockScreen(quotes).priceLine("decaf").join();

        assertEquals("decaf: no quote", line);
    }
}
