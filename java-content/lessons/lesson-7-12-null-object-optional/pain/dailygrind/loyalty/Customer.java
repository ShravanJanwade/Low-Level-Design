package dailygrind.loyalty;

import java.util.Objects;

/** A café customer. Walk-ins have no loyalty card, so their card is null. */
public record Customer(String name, LoyaltyCard card) {
    public Customer {
        Objects.requireNonNull(name, "name");
    }
}
