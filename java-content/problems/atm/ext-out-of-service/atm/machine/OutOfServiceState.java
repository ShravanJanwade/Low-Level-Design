package atm.machine;

/** Closed by an operator: every customer action is refused until the ATM is returned to service. */
final class OutOfServiceState implements AtmState {
    @Override
    public AtmStatus status() {
        return AtmStatus.OUT_OF_SERVICE;
    }

    @Override
    public void returnToService(Atm atm) {
        atm.moveTo(new IdleState());
    }
}
