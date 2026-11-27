package vendingmachine.service;

import vendingmachine.exception.ActionNotAllowedException;
import vendingmachine.model.Coin;
import vendingmachine.model.Pickup;
import vendingmachine.model.Status;

/** One state of the machine. It decides what each button does here and which state comes next. */
interface VendingState {
    Status status();

    default void select(String code) {
        throw refused("choose a product");
    }

    default void insert(Coin coin) {
        throw refused("take a coin");
    }

    default void cancel() {
        throw refused("cancel");
    }

    default Pickup collect() {
        throw refused("hand anything over");
    }

    default long balanceCents() {
        return 0;
    }

    /** A button this state does not handle is refused, and nothing changes. */
    private ActionNotAllowedException refused(String action) {
        return new ActionNotAllowedException("The machine cannot " + action + " while it is " + status());
    }
}
