package atm.machine;

import atm.bank.Bank;
import java.util.List;

/**
 * An automated teller machine. It talks to the bank only through the Bank interface, and hands every action to its
 * current state, which decides whether the action is allowed now.
 */
public final class Atm {
    /** Wrong PINs allowed in one session: the last one makes the ATM keep the card. */
    public static final int MAX_PIN_ATTEMPTS = 3;

    public Atm(Bank bank) {
        throw new UnsupportedOperationException("Part 1: keep the bank, and start with no card inside");
    }

    public void insertCard(String cardNumber) {
        throw new UnsupportedOperationException("Part 1: accept a card when none is inside");
    }

    /** True if the PIN is right. After the third wrong PIN in a session, the ATM keeps the card. */
    public boolean enterPin(String pin) {
        throw new UnsupportedOperationException("Part 1: ask the bank whether the PIN is right");
    }

    public long balance() {
        throw new UnsupportedOperationException("Part 1: ask the bank, once the PIN is checked");
    }

    public void withdraw(long cents) {
        throw new UnsupportedOperationException("Part 1: take the money from the account, once the PIN is checked");
    }

    public void deposit(long cents) {
        throw new UnsupportedOperationException("Part 1: add the money to the account, once the PIN is checked");
    }

    public void ejectCard() {
        throw new UnsupportedOperationException("Part 1: end the session");
    }

    public AtmStatus status() {
        throw new UnsupportedOperationException("Part 1: say where the session stands");
    }

    /** The cards this ATM has kept after too many wrong PINs, oldest first. */
    public List<String> retainedCards() {
        throw new UnsupportedOperationException("Part 1: list the kept cards");
    }
}
