package vendingmachine.service;

import vendingmachine.exception.ActionNotAllowedException;
import vendingmachine.model.Coin;
import vendingmachine.model.Pickup;
import vendingmachine.model.Status;
import vendingmachine.strategy.PaymentMethod;

/**
 * One state of the machine. It decides what each button does here and which state comes next;
 * a button a state does not override is refused.
 */
interface VendingState {
    Status status();

    default void select(String code) {
        throw refused("choose a product");
    }

    default void insert(Coin coin) {
        throw refused("take a coin");
    }

    default void pay(PaymentMethod method) {
        throw refused("take a payment");
    }

    default void cancel() {
        throw refused("cancel");
    }

    default Pickup collect() {
        throw refused("hand anything over");
    }

    default void startRefill() {
        throw refused("start a refill");
    }

    default void restock(String code, int quantity) {
        throw refused("take new stock");
    }

    default void finishRefill() {
        throw refused("finish a refill");
    }

    default void takeOutOfService() {
        throw refused("go out of service");
    }

    default void returnToService() {
        throw refused("return to service");
    }

    default long balanceCents() {
        return 0;
    }

    /** A button this state does not handle is refused, and nothing changes. */
    private ActionNotAllowedException refused(String action) {
        return new ActionNotAllowedException("The machine cannot " + action + " while it is " + status());
    }
}
