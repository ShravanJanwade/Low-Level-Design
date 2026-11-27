package dailygrind.loyalty;

import java.util.Objects;

/** A café customer. Every customer has a card; walk-ins get a NoCard. */
public record Customer(String name, LoyaltyCard card) {
    public Customer {
        Objects.requireNonNull(name, "name");
        Objects.requireNonNull(card, "card");
    }

    public static Customer walkIn() {
        return new Customer("Guest", new NoCard());
    }
}
