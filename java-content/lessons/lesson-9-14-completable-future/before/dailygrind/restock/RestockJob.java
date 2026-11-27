package dailygrind.restock;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.concurrent.ExecutionException;

/** Plans the morning order: one quote per bean, each waited for in turn. */
public final class RestockJob {
    private static final int KILOS = 5;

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
            Quote quote = roaster.quote(bean, KILOS).get();
            return bean + ": " + quote.priceCents() + " cents";
        } catch (ExecutionException failed) {
            return bean + ": no quote";
        }
    }
}
