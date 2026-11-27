package dailygrind.prices;

import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.TreeMap;
import java.util.stream.Collectors;

/** The receiver: the prices on the café's menu board, by drink. Commands change it. */
public final class PriceBoard {
    private final Map<String, Long> prices = new TreeMap<>();

    public void set(String drink, long cents) {
        if (cents <= 0) {
            throw new IllegalArgumentException("price must be positive");
        }
        prices.put(Objects.requireNonNull(drink, "drink"), cents);
    }

    public void remove(String drink) {
        prices.remove(drink);
    }

    public Optional<Long> priceOf(String drink) {
        return Optional.ofNullable(prices.get(drink));
    }

    @Override
    public String toString() {
        return prices.entrySet().stream()
                .map(entry -> entry.getKey() + " " + entry.getValue())
                .collect(Collectors.joining(", "));
    }
}
