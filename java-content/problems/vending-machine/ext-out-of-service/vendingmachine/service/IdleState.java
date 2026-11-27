package vendingmachine.service;

import vendingmachine.exception.SoldOutException;
import vendingmachine.model.Product;
import vendingmachine.model.Status;

/** Waiting for a customer to choose a product, or for an operator to start a refill. */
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
        if (machine.stockOf(code) == 0) {
            throw new SoldOutException(code);
        }
        machine.moveTo(new SelectedState(machine, code, product));
    }

    @Override
    public void startRefill() {
        machine.moveTo(new RefillState(machine));
    }

    @Override
    public void takeOutOfService() {
        machine.moveTo(new OutOfServiceState(machine));
    }
}
