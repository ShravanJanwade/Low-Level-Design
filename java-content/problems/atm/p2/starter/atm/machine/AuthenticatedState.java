package atm.machine;

/** The PIN was right: the customer can check the balance, withdraw and deposit until the card comes out. */
final class AuthenticatedState implements AtmState {
    private final String cardNumber;

    AuthenticatedState(String cardNumber) {
        this.cardNumber = cardNumber;
    }

    @Override
    public AtmStatus status() {
        return AtmStatus.AUTHENTICATED;
    }

    @Override
    public long balance(Atm atm) {
        return atm.bank().balance(cardNumber);
    }

    @Override
    public void withdraw(Atm atm, long cents) {
        atm.bank().withdraw(cardNumber, cents);
    }

    @Override
    public void deposit(Atm atm, long cents) {
        atm.bank().deposit(cardNumber, cents);
    }

    @Override
    public void ejectCard(Atm atm) {
        atm.moveTo(new IdleState());
    }
}
