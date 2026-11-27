package vendingmachine.service;

import vendingmachine.exception.ActionNotAllowedException;
import vendingmachine.model.Status;

/** An operator has the machine open: slots can be restocked, and customers are turned away. */
final class RefillState implements VendingState {
    private final VendingMachine machine;

    RefillState(VendingMachine machine) {
        this.machine = machine;
    }

    @Override
    public Status status() {
        return Status.REFILL;
    }

    @Override
    public void restock(String code, int quantity) {
        machine.addStock(code, quantity);
    }

    @Override
    public void finishRefill() {
        if (machine.allEmpty()) {
            throw new ActionNotAllowedException("Every slot is still empty: load at least one before closing");
        }
        machine.moveTo(new IdleState(machine));
    }
}
