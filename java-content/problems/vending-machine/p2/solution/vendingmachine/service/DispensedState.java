package vendingmachine.service;

import vendingmachine.model.Pickup;
import vendingmachine.model.Status;

/** The tray holds a product and its change, or refunded coins, until the customer collects them. */
final class DispensedState implements VendingState {
    private final VendingMachine machine;
    private final Pickup tray;

    DispensedState(VendingMachine machine, Pickup tray) {
        this.machine = machine;
        this.tray = tray;
    }

    @Override
    public Status status() {
        return Status.DISPENSED;
    }

    @Override
    public Pickup collect() {
        machine.moveTo(machine.stateForStock());
        return tray;
    }
}
