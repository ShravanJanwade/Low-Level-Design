package dailygrind.ordering;

import java.util.ArrayList;
import java.util.List;

/** Charges cards, and nothing else. */
public final class CardTerminal {
    private final List<String> charges = new ArrayList<>();

    public void charge(String customer, long cents) {
        charges.add(customer + " " + cents);
    }

    public List<String> charges() {
        return List.copyOf(charges);
    }
}
