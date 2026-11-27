package vendingmachine.service;

import java.util.List;
import java.util.Objects;
import vendingmachine.model.Coin;
import vendingmachine.model.Pickup;
import vendingmachine.model.Product;
import vendingmachine.model.Slot;
import vendingmachine.model.Status;
import vendingmachine.strategy.PaymentMethod;

/** The machine customers and operators use. It holds the stock and hands each button press to its state. */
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

    /** Pays for the chosen product with a card or another method instead of coins. */
    public void pay(PaymentMethod method) {
        state.pay(Objects.requireNonNull(method, "method"));
    }

    /** Gives back the coins inserted so far, through the tray. */
    public void cancel() {
        state.cancel();
    }

    /** Empties the tray: the product bought, if any, and the coins given back. */
    public Pickup collect() {
        return state.collect();
    }

    /** An operator opens the machine to refill it. */
    public void startRefill() {
        state.startRefill();
    }

    /** Adds items to a slot during a refill. */
    public void restock(String code, int quantity) {
        state.restock(Objects.requireNonNull(code, "code"), quantity);
    }

    /** Closes the machine after a refill. */
    public void finishRefill() {
        state.finishRefill();
    }

    /** A technician takes the machine out of service, for a repair. */
    public void takeOutOfService() {
        state.takeOutOfService();
    }

    /** The technician puts the machine back in service. */
    public void returnToService() {
        state.returnToService();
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

    Product productAt(String code) {
        return inventory.productAt(code);
    }

    void takeOne(String code) {
        inventory.takeOne(code);
    }

    void addStock(String code, int quantity) {
        inventory.add(code, quantity);
    }

    boolean allEmpty() {
        return inventory.allEmpty();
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
