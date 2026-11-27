package vendingmachine.model;

import java.util.Objects;

/** One slot of the machine: its code, the product in it and how many are loaded. */
public record Slot(String code, Product product, int quantity) {
    public Slot {
        Objects.requireNonNull(code, "code");
        Objects.requireNonNull(product, "product");
        if (code.isBlank()) {
            throw new IllegalArgumentException("A slot needs a code");
        }
        if (quantity < 0) {
            throw new IllegalArgumentException("A slot cannot hold a negative quantity, got " + quantity);
        }
    }
}
