package dailygrind.reports;

import java.util.Objects;

/** One product's sales for the day: how many cups and how much money. */
public record SalesLine(String product, int cups, long cents) {
    public SalesLine {
        Objects.requireNonNull(product, "product");
        if (cups < 0 || cents < 0) {
            throw new IllegalArgumentException("cups and cents must not be negative");
        }
    }
}
