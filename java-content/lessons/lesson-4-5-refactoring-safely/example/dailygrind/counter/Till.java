package dailygrind.counter;

import java.util.List;

/** Rings up counter orders, using the café's pricing rules. */
public class Till {
    private final Pricing pricing = new Pricing();

    public long total(List<String> drinks, boolean member) {
        return pricing.totalCents(drinks, member);
    }
}
