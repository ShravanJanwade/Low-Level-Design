package dailygrind.loyalty;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

/** Remembers each customer's usual drink, keyed by the id's text because CustomerId has no equals. */
public class FavoriteDrinks {
    private final Map<String, String> favorites = new HashMap<>();

    public void remember(CustomerId customer, String drink) {
        favorites.put(customer.value(), drink);
    }

    public Optional<String> favoriteOf(CustomerId customer) {
        return Optional.ofNullable(favorites.get(customer.value()));
    }
}
