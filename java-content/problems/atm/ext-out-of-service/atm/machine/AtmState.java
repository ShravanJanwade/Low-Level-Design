package atm.machine;

/**
 * One stage of a customer's session. Each state allows only the actions that make sense in it; every other action is
 * refused with IllegalStateException.
 */
interface AtmState {
    AtmStatus status();

    default void insertCard(Atm atm, String cardNumber) {
        throw refused("insert a card");
    }

    default boolean enterPin(Atm atm, String pin) {
        throw refused("enter a PIN");
    }

    default long balance(Atm atm) {
        throw refused("check the balance");
    }

    default void withdraw(Atm atm, long cents) {
        throw refused("withdraw");
    }

    default void deposit(Atm atm, long cents) {
        throw refused("deposit");
    }

    default void ejectCard(Atm atm) {
        throw refused("eject a card");
    }

    default void takeOutOfService(Atm atm) {
        throw refused("close the ATM");
    }

    default void returnToService(Atm atm) {
        throw refused("reopen the ATM");
    }

    private IllegalStateException refused(String action) {
        return new IllegalStateException("Cannot " + action + " while the ATM is " + status());
    }
}
