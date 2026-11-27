package dailygrind.orders;

import java.util.Objects;

/** Published once an order has been taken: its number, who ordered and what. Leave as it is. */
public record OrderPlaced(String number, String customer, String drink) implements DomainEvent {
    public OrderPlaced {
        Objects.requireNonNull(number, "number");
        Objects.requireNonNull(customer, "customer");
        Objects.requireNonNull(drink, "drink");
    }
}
