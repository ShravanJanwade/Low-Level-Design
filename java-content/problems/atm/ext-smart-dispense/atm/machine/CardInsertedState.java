package atm.machine;

/** A card is inside, and its PIN is not checked yet. Three wrong PINs and the ATM keeps the card. */
final class CardInsertedState implements AtmState {
    private final String cardNumber;
    private int wrongPins;

    CardInsertedState(String cardNumber) {
        this.cardNumber = cardNumber;
    }

    @Override
    public AtmStatus status() {
        return AtmStatus.CARD_INSERTED;
    }

    @Override
    public boolean enterPin(Atm atm, String pin) {
        if (atm.bank().verifyPin(cardNumber, pin)) {
            atm.moveTo(new AuthenticatedState(cardNumber));
            return true;
        }
        wrongPins++;
        if (wrongPins == Atm.MAX_PIN_ATTEMPTS) {
            atm.retain(cardNumber);
            atm.moveTo(new IdleState());
        }
        return false;
    }

    @Override
    public void ejectCard(Atm atm) {
        atm.moveTo(new IdleState());
    }
}
