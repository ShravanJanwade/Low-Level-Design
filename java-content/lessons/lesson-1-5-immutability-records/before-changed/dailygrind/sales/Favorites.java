package dailygrind.sales;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

/** Remembers each regular's usual drink, as a copy, so later menu changes do not alter it. */
public class Favorites {
    private final Map<String, MenuItem> usual = new HashMap<>();

    public void remember(String customer, MenuItem item) {
        usual.put(customer, new MenuItem(item.getName(), item.getPriceCents(), item.isVegan()));
    }

    public Optional<MenuItem> usualFor(String customer) {
        return Optional.ofNullable(usual.get(customer))
                .map(item -> new MenuItem(item.getName(), item.getPriceCents(), item.isVegan()));
    }
}
