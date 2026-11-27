package vendingmachine.service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import vendingmachine.exception.UnknownProductException;
import vendingmachine.model.Product;
import vendingmachine.model.Slot;

/** How many of each product the machine holds, slot by slot. */
final class Inventory {
    private final Map<String, Product> products = new HashMap<>();
    private final Map<String, Integer> stock = new HashMap<>();

    Inventory(List<Slot> slots) {
        Objects.requireNonNull(slots, "slots");
        if (slots.isEmpty()) {
            throw new IllegalArgumentException("A machine needs at least one slot");
        }
        for (Slot slot : slots) {
            if (products.putIfAbsent(slot.code(), slot.product()) != null) {
                throw new IllegalArgumentException("Slot " + slot.code() + " is listed twice");
            }
            stock.put(slot.code(), slot.quantity());
        }
    }

    Product productAt(String code) {
        Product product = products.get(code);
        if (product == null) {
            throw new UnknownProductException(code);
        }
        return product;
    }

    int stockOf(String code) {
        productAt(code);
        return stock.get(code);
    }

    /** Takes one item out of a slot that the caller knows is not empty. */
    void takeOne(String code) {
        stock.merge(code, -1, Integer::sum);
    }

    /** Adds items to a slot during a refill. */
    void add(String code, int quantity) {
        productAt(code);
        if (quantity < 1) {
            throw new IllegalArgumentException("Restock at least one item, got " + quantity);
        }
        stock.merge(code, quantity, Integer::sum);
    }

    boolean allEmpty() {
        return stock.values().stream().allMatch(quantity -> quantity == 0);
    }
}
