package dailygrind.menu;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/** The pastries section of the menu. The other section is the same code with the types changed. */
public class PastryMenu {
    private final List<Pastry> pastries = new ArrayList<>();

    public void add(Pastry pastry) {
        pastries.add(pastry);
    }

    public Optional<Pastry> cheapest() {
        Pastry best = null;
        for (Pastry pastry : pastries) {
            if (best == null || pastry.priceCents() < best.priceCents()) {
                best = pastry;
            }
        }
        return Optional.ofNullable(best);
    }

    public List<Pastry> atMost(long maxCents) {
        List<Pastry> result = new ArrayList<>();
        for (Pastry pastry : pastries) {
            if (pastry.priceCents() <= maxCents) {
                result.add(pastry);
            }
        }
        return result;
    }
}
