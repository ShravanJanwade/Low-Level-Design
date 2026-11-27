package vendingmachine.model;

/** What the machine is doing right now, as its screen would show it. */
public enum Status {
    /** Waiting for a customer to choose a product. */
    IDLE,
    /** A product is chosen and the machine is waiting for payment. */
    SELECTED,
    /** The tray holds a product and change, or refunded coins, waiting to be collected. */
    DISPENSED
}
