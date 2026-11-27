package vendingmachine.service;

import vendingmachine.model.Product;
import vendingmachine.model.Status;

/** Waiting for a customer to choose a product. */
final class IdleState implements VendingState {
    private final VendingMachine machine;

    IdleState(VendingMachine machine) {
        this.machine = machine;
    }

    @Override
    public Status status() {
        return Status.IDLE;
    }

    @Override
    public void select(String code) {
        Product product = machine.productAt(code);
        machine.moveTo(new SelectedState(machine, product));
    }
}
