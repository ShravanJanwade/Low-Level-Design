package dailygrind.desk;

import java.util.HashMap;
import java.util.Map;

/** The menu, plus a few things that crept in over time. */
public class Menu {
    private final Map<String, Long> pricesCents = new HashMap<>();
    private final Map<String, Integer> stamps = new HashMap<>();
    private int shiftHours;

    public void add(String drink, long priceCents) {
        pricesCents.put(drink, priceCents);
    }

    public long priceOf(String drink) {
        return pricesCents.get(drink);
    }

    public void addStamp(String customer) {
        stamps.merge(customer, 1, Integer::sum);
    }

    public void logShift(int hours) {
        shiftHours += hours;
    }

    public boolean sells(String drink) {
        return pricesCents.containsKey(drink);
    }
}
