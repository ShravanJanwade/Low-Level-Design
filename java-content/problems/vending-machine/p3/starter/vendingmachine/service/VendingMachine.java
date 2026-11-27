package vendingmachine.service;

import java.util.List;
import java.util.Objects;
import vendingmachine.model.Coin;
import vendingmachine.model.Pickup;
import vendingmachine.model.Product;
import vendingmachine.model.Slot;
import vendingmachine.model.Status;
import vendingmachine.strategy.PaymentMethod;

/** The machine customers use. It holds the stock and hands every button press to its current state. */
public final class VendingMachine {
    private final Inventory inventory;
    private VendingState state;

    public VendingMachine(List<Slot> slots) {
        this.inventory = new Inventory(slots);
        this.state = stateForStock();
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

    /** How many items are left in a slot. */
    public int stockOf(String code) {
        return inventory.stockOf(Objects.requireNonNull(code, "code"));
    }

    /** Part 3: pays for the chosen product with a card or another method instead of coins. */
    public void pay(PaymentMethod method) {
        throw new UnsupportedOperationException("Part 3: charge the price through the payment method");
    }

    /** Part 3: an operator opens the machine to refill it. */
    public void startRefill() {
        throw new UnsupportedOperationException("Part 3: enter REFILL from IDLE or SOLD_OUT");
    }

    /** Part 3: adds items to a slot during a refill. */
    public void restock(String code, int quantity) {
        throw new UnsupportedOperationException("Part 3: add stock to a slot while refilling");
    }

    /** Part 3: closes the machine after a refill. */
    public void finishRefill() {
        throw new UnsupportedOperationException("Part 3: go back to IDLE once some slot has stock");
    }

    /** The product in a slot; the states call this. */
    Product productAt(String code) {
        return inventory.productAt(code);
    }

    /** Takes one item out of a slot when a sale completes. */
    void takeOne(String code) {
        inventory.takeOne(code);
    }

    /** IDLE while any slot has stock, SOLD_OUT once every slot is empty. */
    VendingState stateForStock() {
        return inventory.allEmpty() ? new SoldOutState(this) : new IdleState(this);
    }

    /** Switches to the next state; only the states call this. */
    void moveTo(VendingState next) {
        state = next;
    }
}
