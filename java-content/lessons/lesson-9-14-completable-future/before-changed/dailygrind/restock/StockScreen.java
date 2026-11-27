package dailygrind.restock;

import java.util.Objects;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;

/** The manager's screen: today's price per kilo for one bean. */
public final class StockScreen {
    private static final long LIMIT_SECONDS = 2;

    private final Roaster roaster;

    public StockScreen(Roaster roaster) {
        this.roaster = Objects.requireNonNull(roaster, "roaster");
    }

    public String priceLine(String bean) throws InterruptedException {
        try {
            Quote quote = roaster.quote(bean, 1).get(LIMIT_SECONDS, TimeUnit.SECONDS);
            return bean + ": " + quote.priceCents() + " cents a kilo";
        } catch (ExecutionException | TimeoutException failed) {
            return bean + ": no quote";
        }
    }
}
