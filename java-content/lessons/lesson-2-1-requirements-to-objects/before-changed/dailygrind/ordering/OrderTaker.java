package dailygrind.ordering;

import java.util.ArrayList;
import java.util.List;

/** Takes café orders. Sizes are strings, and each drink's data lives in parallel lists. */
public class OrderTaker {
    private final List<String> drinks = new ArrayList<>();
    private final List<String> sizes = new ArrayList<>();
    private final List<Long> prices = new ArrayList<>();

    public void add(String drink, String size, long basePriceCents) {
        if (!size.equals("SMALL") && !size.equals("MEDIUM") && !size.equals("LARGE")) {
            throw new IllegalArgumentException("Unknown size: " + size);
        }
        drinks.add(drink);
        sizes.add(size);
        if (size.equals("LARGE")) {
            prices.add(basePriceCents + 100);
        } else {
            prices.add(size.equals("MEDIUM") ? basePriceCents + 50 : basePriceCents);
        }
    }

    public long totalCents() {
        long total = 0;
        for (long price : prices) {
            total += price;
        }
        return total;
    }

    public String drinkOf(int line) {
        return drinks.get(line);
    }

    public String sizeOf(int line) {
        return sizes.get(line);
    }
}
