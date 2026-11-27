package dailygrind.menu;

import java.util.ArrayList;
import java.util.List;

/** The pastries section: DrinkMenu copied before it switched to Optional, with the types changed. */
public class PastryMenu {
    private final List<Pastry> pastries = new ArrayList<>();

    public void add(Pastry pastry) {
        pastries.add(pastry);
    }

    public Pastry cheapest() {
        Pastry best = null;
        for (Pastry pastry : pastries) {
            if (best == null || pastry.priceCents() < best.priceCents()) {
                best = pastry;
            }
        }
        return best;
    }
}
