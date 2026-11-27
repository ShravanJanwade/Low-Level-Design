package dailygrind.stock;

import java.util.List;
import java.util.Set;
import java.util.TreeSet;

/** The menu screen: shows drinks as sold out while an ingredient they need is at zero. */
public final class MenuBoard implements StockListener {
    private final Set<String> soldOut = new TreeSet<>();

    @Override
    public void stockChanged(String ingredient, int unitsLeft) {
        if (unitsLeft == 0) {
            soldOut.add(ingredient);
        } else {
            soldOut.remove(ingredient);
        }
    }

    public List<String> soldOut() {
        return List.copyOf(soldOut);
    }
}
