package dailygrind.ordering;

import java.util.ArrayList;
import java.util.List;

/** Charges the card, then passes the order on to the kitchen. */
public final class CardTerminal {
    private final Kitchen kitchen;
    private final List<String> charges = new ArrayList<>();

    public CardTerminal(Kitchen kitchen) {
        this.kitchen = kitchen;
    }

    public String charge(String customer, String drink, long cents) {
        charges.add(customer + " " + cents);
        return kitchen.prepare(customer, drink);
    }

    public List<String> charges() {
        return List.copyOf(charges);
    }
}
