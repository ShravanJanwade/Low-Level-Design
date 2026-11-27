package vendingmachine.service;

import java.util.Map;
import vendingmachine.model.Coin;
import vendingmachine.model.Pickup;
import vendingmachine.model.Product;
import vendingmachine.model.Status;

/** The machine customers use: choose a product, pay in coins, and collect it with any change. */
public final class VendingMachine {

    public VendingMachine(Map<String, Product> products) {
        throw new UnsupportedOperationException("Part 1: keep the products by slot code and start IDLE");
    }

    /** Chooses the product in a slot, such as "A1". */
    public void select(String code) {
        throw new UnsupportedOperationException("Part 1: choose a product while the machine is IDLE");
    }

    /** Takes one coin towards the chosen product. */
    public void insert(Coin coin) {
        throw new UnsupportedOperationException("Part 1: add the coin, and drop the product once it is paid for");
    }

    /** Gives back the coins inserted so far, through the tray. */
    public void cancel() {
        throw new UnsupportedOperationException("Part 1: put the inserted coins in the tray");
    }

    /** Empties the tray: the product bought, if any, and the coins given back. */
    public Pickup collect() {
        throw new UnsupportedOperationException("Part 1: hand over what is in the tray and go back to IDLE");
    }

    /** What the machine is doing right now. */
    public Status status() {
        throw new UnsupportedOperationException("Part 1: report the current status");
    }

    /** The cents inserted so far for the current choice. */
    public long balanceCents() {
        throw new UnsupportedOperationException("Part 1: add up the coins inserted for this choice");
    }
}
