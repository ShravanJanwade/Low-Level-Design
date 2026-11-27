package dailygrind.stock;

import java.util.List;
import java.util.Set;
import java.util.TreeSet;

/** The menu screen: shows drinks as sold out while an ingredient they need is at zero. */
public final class MenuBoard {
    private final Set<String> soldOut = new TreeSet<>();

    public void markSoldOut(String ingredient) {
        soldOut.add(ingredient);
    }

    public void markAvailable(String ingredient) {
        soldOut.remove(ingredient);
    }

    public List<String> soldOut() {
        return List.copyOf(soldOut);
    }
}
