package shoppingcart.discount;

import java.util.Objects;

/** One line of money off on a receipt, such as "Buy one get one free on bakery: 325 cents". Leave this file as it is. */
public record Saving(String name, long cents) {

    public Saving {
        Objects.requireNonNull(name, "name");
        if (cents < 1) {
            throw new IllegalArgumentException("A saving must be at least 1 cent, got " + cents);
        }
    }
}
