package dailygrind.stock;

import java.util.List;
import java.util.Set;
import java.util.TreeSet;

/** The loyalty app: hides drinks whose ingredient has run out. */
public final class LoyaltyApp implements StockListener {
    private final Set<String> hidden = new TreeSet<>();

    @Override
    public void stockChanged(String ingredient, int unitsLeft) {
        if (unitsLeft == 0) {
            hidden.add(ingredient);
        } else {
            hidden.remove(ingredient);
        }
    }

    public List<String> hidden() {
        return List.copyOf(hidden);
    }
}
