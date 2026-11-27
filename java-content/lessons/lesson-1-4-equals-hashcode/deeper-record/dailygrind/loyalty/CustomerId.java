package dailygrind.loyalty;

import java.util.Objects;

/** The same value object as a record: equals, hashCode and toString are generated. */
public record CustomerId(String value) {
    public CustomerId {
        Objects.requireNonNull(value, "value");
    }
}
