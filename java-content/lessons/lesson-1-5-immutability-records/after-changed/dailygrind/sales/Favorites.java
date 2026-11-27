package dailygrind.sales;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

/** Remembers each regular's usual drink. MenuItem never changes, so no copies are needed. */
public class Favorites {
    private final Map<String, MenuItem> usual = new HashMap<>();

    public void remember(String customer, MenuItem item) {
        usual.put(customer, item);
    }

    public Optional<MenuItem> usualFor(String customer) {
        return Optional.ofNullable(usual.get(customer));
    }
}
