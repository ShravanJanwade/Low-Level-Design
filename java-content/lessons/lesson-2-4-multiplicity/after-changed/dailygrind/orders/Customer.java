package dailygrind.orders;

import java.util.Objects;

/** A customer. In this design a customer holds no references to orders. */
public final class Customer {
    private final String name;

    public Customer(String name) {
        this.name = Objects.requireNonNull(name, "name");
    }

    public String name() {
        return name;
    }
}
