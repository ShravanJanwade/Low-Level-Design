package dailygrind.loyalty;

import java.util.Objects;

/** CustomerId's equals written without pattern matching, for Java 8 to 15. */
public final class CustomerId {
    private final String value;

    public CustomerId(String value) {
        this.value = Objects.requireNonNull(value, "value");
    }

    public String value() {
        return value;
    }

    @Override
    public boolean equals(Object other) {
        if (this == other) {
            return true;
        }
        if (!(other instanceof CustomerId)) {
            return false;
        }
        CustomerId that = (CustomerId) other;
        return value.equals(that.value);
    }

    @Override
    public int hashCode() {
        return value.hashCode();
    }

    @Override
    public String toString() {
        return "CustomerId(" + value + ")";
    }
}
