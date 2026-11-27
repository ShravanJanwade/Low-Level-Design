package atm.machine;

/** No card inside: the only thing to do is insert one. */
final class IdleState implements AtmState {
    @Override
    public AtmStatus status() {
        return AtmStatus.IDLE;
    }

    @Override
    public void insertCard(Atm atm, String cardNumber) {
        atm.moveTo(new CardInsertedState(cardNumber));
    }

    /** Only an idle ATM can close: a customer in the middle of a session finishes first. */
    @Override
    public void takeOutOfService(Atm atm) {
        atm.moveTo(new OutOfServiceState());
    }
}
