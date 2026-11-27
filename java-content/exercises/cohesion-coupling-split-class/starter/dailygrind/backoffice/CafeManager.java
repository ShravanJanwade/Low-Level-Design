package dailygrind.backoffice;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** The back office: counts stock and looks after the tip jar. Two jobs, one class. */
public class CafeManager {
    private final Map<String, Integer> stock = new HashMap<>();
    private long tipsCents;

    public void restock(String item, int units) {
        if (units <= 0) {
            throw new IllegalArgumentException("Restock at least one unit");
        }
        stock.merge(item, units, Integer::sum);
    }

    public void use(String item, int units) {
        int onHand = stockOf(item);
        if (units > onHand) {
            throw new IllegalStateException("Only " + onHand + " " + item + " left");
        }
        stock.put(item, onHand - units);
    }

    public int stockOf(String item) {
        return stock.getOrDefault(item, 0);
    }

    public void addTip(long cents) {
        if (cents <= 0) {
            throw new IllegalArgumentException("A tip must be positive");
        }
        tipsCents += cents;
    }

    public long tipsCents() {
        return tipsCents;
    }

    /** Splits the jar evenly; the first shares get any leftover cents. */
    public List<Long> splitTips(int staff) {
        if (staff <= 0) {
            throw new IllegalArgumentException("Split between at least one person");
        }
        List<Long> shares = new ArrayList<>();
        for (int i = 0; i < staff; i++) {
            shares.add(tipsCents / staff + (i < tipsCents % staff ? 1 : 0));
        }
        return shares;
    }
}
