package dailygrind.orders;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** The day's orders, kept in memory. One class that plays all three roles. */
public class InMemoryOrderStore implements OrderIntake, PickupQueue, TakingsReport {
    private final List<String> drinks = new ArrayList<>();
    private long takingsCents;

    @Override
    public void place(String drink, long priceCents) {
        drinks.add(Objects.requireNonNull(drink, "drink"));
        takingsCents += priceCents;
    }

    @Override
    public List<String> waiting() {
        return List.copyOf(drinks);
    }

    @Override
    public long takingsCents() {
        return takingsCents;
    }

    @Override
    public int orderCount() {
        return drinks.size();
    }
}
