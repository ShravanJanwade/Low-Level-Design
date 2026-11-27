package vendingmachine.service;

import java.util.List;
import java.util.Map;
import java.util.Objects;
import vendingmachine.exception.UnknownProductException;
import vendingmachine.model.Coin;
import vendingmachine.model.Pickup;
import vendingmachine.model.Product;
import vendingmachine.model.Slot;
import vendingmachine.model.Status;

/** The machine customers use. It holds the products and hands every button press to its current state. */
public final class VendingMachine {
    private final Map<String, Product> products;
    private VendingState state;

    public VendingMachine(Map<String, Product> products) {
        Objects.requireNonNull(products, "products");
        if (products.isEmpty()) {
            throw new IllegalArgumentException("A machine needs at least one product");
        }
        this.products = Map.copyOf(products);
        this.state = new IdleState(this);
    }

    /** Part 2: a machine built from slots, each with a product and a quantity. */
    public VendingMachine(List<Slot> slots) {
        throw new UnsupportedOperationException("Part 2: keep each slot's product and stock, and start IDLE or SOLD_OUT");
    }

    /** Part 2: how many items are left in a slot. */
    public int stockOf(String code) {
        throw new UnsupportedOperationException("Part 2: report the stock left in a slot");
    }

    /** Chooses the product in a slot, such as "A1". */
    public void select(String code) {
        state.select(Objects.requireNonNull(code, "code"));
    }

    /** Takes one coin towards the chosen product. */
    public void insert(Coin coin) {
        state.insert(Objects.requireNonNull(coin, "coin"));
    }

    /** Gives back the coins inserted so far, through the tray. */
    public void cancel() {
        state.cancel();
    }

    /** Empties the tray: the product bought, if any, and the coins given back. */
    public Pickup collect() {
        return state.collect();
    }

    /** What the machine is doing right now. */
    public Status status() {
        return state.status();
    }

    /** The cents inserted so far for the current choice. */
    public long balanceCents() {
        return state.balanceCents();
    }

    /** The product in a slot; the states call this. */
    Product productAt(String code) {
        Product product = products.get(code);
        if (product == null) {
            throw new UnknownProductException(code);
        }
        return product;
    }

    /** Switches to the next state; only the states call this. */
    void moveTo(VendingState next) {
        state = next;
    }
}
