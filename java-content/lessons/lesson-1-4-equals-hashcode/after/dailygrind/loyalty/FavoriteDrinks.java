package dailygrind.loyalty;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

/** Remembers each customer's usual drink. */
public class FavoriteDrinks {
    private final Map<CustomerId, String> favorites = new HashMap<>();

    public void remember(CustomerId customer, String drink) {
        favorites.put(customer, drink);
    }

    public Optional<String> favoriteOf(CustomerId customer) {
        return Optional.ofNullable(favorites.get(customer));
    }
}
