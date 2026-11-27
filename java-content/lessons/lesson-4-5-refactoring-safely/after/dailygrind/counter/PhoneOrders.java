package dailygrind.counter;

import java.util.List;

/** The phone-order screen. It asks Pricing for the total, the same as the till. */
public class PhoneOrders {
    private final Pricing pricing = new Pricing();

    public String quote(List<String> items, boolean member) {
        return items.size() + " drinks, " + pricing.totalCents(items, member) + " cents";
    }
}
