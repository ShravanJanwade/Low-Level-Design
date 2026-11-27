package dailygrind.restock;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.concurrent.ExecutionException;

/** The morning restock: for each bean, ask for a quote, wait, place the order, wait. */
public final class RestockJob {
    private static final int KILOS = 5;

    private final Roaster roaster;

    public RestockJob(Roaster roaster) {
        this.roaster = Objects.requireNonNull(roaster, "roaster");
    }

    public List<String> restock(List<String> beans)
            throws InterruptedException, ExecutionException {
        List<String> lines = new ArrayList<>();
        for (String bean : beans) {
            Quote quote = roaster.quote(bean, KILOS).get();
            String orderId = roaster.order(quote).get();
            lines.add(bean + ": " + orderId);
        }
        return lines;
    }
}
