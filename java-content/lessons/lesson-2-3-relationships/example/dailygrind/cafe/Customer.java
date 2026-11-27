package dailygrind.cafe;

import java.util.Objects;

/** A customer. Customers exist before, and after, any one order. */
public record Customer(String name) {
    public Customer {
        Objects.requireNonNull(name, "name");
    }
}
