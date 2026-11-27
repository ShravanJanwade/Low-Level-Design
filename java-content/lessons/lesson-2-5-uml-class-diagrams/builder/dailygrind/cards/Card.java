package dailygrind.cards;

import java.util.Objects;

/** Any card a customer carries. Each kind of card describes itself. */
public abstract class Card {
    protected final String number;

    protected Card(String number) {
        this.number = Objects.requireNonNull(number, "number");
    }

    public abstract String describe();
}
