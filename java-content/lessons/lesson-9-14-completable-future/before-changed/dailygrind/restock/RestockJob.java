package dailygrind.restock;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;

/** Plans the morning order: one quote per bean, each waited for in turn. */
public final class RestockJob {
    private static final int KILOS = 5;
    private static final long LIMIT_SECONDS = 2;

    private final Roaster roaster;

    public RestockJob(Roaster roaster) {
        this.roaster = Objects.requireNonNull(roaster, "roaster");
    }

    public List<String> plan(List<String> beans) throws InterruptedException {
        List<String> plan = new ArrayList<>();
        for (String bean : beans) {
            plan.add(line(bean));
        }
        return plan;
    }

    private String line(String bean) throws InterruptedException {
        try {
            Quote quote = roaster.quote(bean, KILOS).get(LIMIT_SECONDS, TimeUnit.SECONDS);
            return bean + ": " + quote.priceCents() + " cents";
        } catch (ExecutionException | TimeoutException failed) {
            return bean + ": no quote";
        }
    }
}
