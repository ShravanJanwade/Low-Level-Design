package vendingmachine.model;

/** What the machine is doing right now, as its screen would show it. */
public enum Status {
    /** Waiting for a customer to choose a product. */
    IDLE,
    /** A product is chosen and the machine is waiting for payment. */
    SELECTED,
    /** The tray holds a product and change, or refunded coins, waiting to be collected. */
    DISPENSED,
    /** Every slot is empty, so the machine takes no orders and no coins. */
    SOLD_OUT,
    /** An operator is refilling the slots, so customers are turned away. */
    REFILL,
    /** A technician has taken the machine out of service, so nothing works until it comes back. */
    OUT_OF_SERVICE
}
