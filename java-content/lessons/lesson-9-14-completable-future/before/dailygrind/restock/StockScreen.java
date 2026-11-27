package dailygrind.restock;

import java.util.Objects;
import java.util.concurrent.ExecutionException;

/** The manager's screen: today's price per kilo for one bean. */
public final class StockScreen {
    private final Roaster roaster;

    public StockScreen(Roaster roaster) {
        this.roaster = Objects.requireNonNull(roaster, "roaster");
    }

    public String priceLine(String bean) throws InterruptedException {
        try {
            Quote quote = roaster.quote(bean, 1).get();
            return bean + ": " + quote.priceCents() + " cents a kilo";
        } catch (ExecutionException failed) {
            return bean + ": no quote";
        }
    }
}
