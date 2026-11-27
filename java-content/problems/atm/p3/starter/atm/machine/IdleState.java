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
}
