package vendingmachine.service;

import vendingmachine.exception.SoldOutException;
import vendingmachine.model.Status;

/** Every slot is empty: each choice is sold out, and only an operator's refill helps. */
final class SoldOutState implements VendingState {
    private final VendingMachine machine;

    SoldOutState(VendingMachine machine) {
        this.machine = machine;
    }

    @Override
    public Status status() {
        return Status.SOLD_OUT;
    }

    @Override
    public void select(String code) {
        machine.productAt(code);
        throw new SoldOutException(code);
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
