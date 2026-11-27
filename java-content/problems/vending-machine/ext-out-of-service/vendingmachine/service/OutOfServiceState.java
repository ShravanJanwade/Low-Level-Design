package vendingmachine.service;

import vendingmachine.model.Status;

/** A technician has the machine out of service: every button is refused until it returns to service. */
final class OutOfServiceState implements VendingState {
    private final VendingMachine machine;

    OutOfServiceState(VendingMachine machine) {
        this.machine = machine;
    }

    @Override
    public Status status() {
        return Status.OUT_OF_SERVICE;
    }

    @Override
    public void returnToService() {
        machine.moveTo(machine.stateForStock());
    }
}
