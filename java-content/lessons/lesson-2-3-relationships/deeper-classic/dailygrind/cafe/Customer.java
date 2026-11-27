package dailygrind.cafe;

import java.util.Objects;

/** Customer written the classic way, as it would be before records (Java 16). */
public final class Customer {
    private final String name;

    public Customer(String name) {
        this.name = Objects.requireNonNull(name, "name");
    }

    public String name() {
        return name;
    }

    @Override
    public boolean equals(Object other) {
        if (this == other) {
            return true;
        }
        if (!(other instanceof Customer)) {
            return false;
        }
        Customer that = (Customer) other;
        return name.equals(that.name);
    }

    @Override
    public int hashCode() {
        return name.hashCode();
    }

    @Override
    public String toString() {
        return "Customer[name=" + name + "]";
    }
}
