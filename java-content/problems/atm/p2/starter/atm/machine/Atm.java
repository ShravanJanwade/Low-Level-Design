package atm.machine;

import atm.bank.Bank;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/**
 * An automated teller machine. It talks to the bank only through the Bank interface, and hands every action to its
 * current state, which decides whether the action is allowed now.
 */
public final class Atm {
    /** Wrong PINs allowed in one session: the last one makes the ATM keep the card. */
    public static final int MAX_PIN_ATTEMPTS = 3;

    private final Bank bank;
    private final List<String> retainedCards = new ArrayList<>();
    private AtmState state = new IdleState();

    public Atm(Bank bank) {
        this.bank = Objects.requireNonNull(bank, "bank");
    }

    /** Part 2: an ATM with notes to hand out. */
    public Atm(Bank bank, CashDispenser cash) {
        throw new UnsupportedOperationException("Part 2: keep the cash dispenser as well as the bank");
    }

    public void insertCard(String cardNumber) {
        state.insertCard(this, Objects.requireNonNull(cardNumber, "cardNumber"));
    }

    /** True if the PIN is right. After the third wrong PIN in a session, the ATM keeps the card. */
    public boolean enterPin(String pin) {
        return state.enterPin(this, Objects.requireNonNull(pin, "pin"));
    }

    public long balance() {
        return state.balance(this);
    }

    public void withdraw(long cents) {
        state.withdraw(this, requirePositive(cents));
    }

    public void deposit(long cents) {
        state.deposit(this, requirePositive(cents));
    }

    public void ejectCard() {
        state.ejectCard(this);
    }

    public AtmStatus status() {
        return state.status();
    }

    /** The cards this ATM has kept after too many wrong PINs, oldest first. */
    public List<String> retainedCards() {
        return List.copyOf(retainedCards);
    }

    /** Part 2: empties the tray: the notes withdrawn since the customer last took cash. */
    public Banknotes takeCash() {
        throw new UnsupportedOperationException("Part 2: hand over the tray and leave it empty");
    }

    /** Part 2: the notes the ATM still holds. */
    public Banknotes notesLeft() {
        throw new UnsupportedOperationException("Part 2: ask the cash dispenser");
    }

    // For the states.

    Bank bank() {
        return bank;
    }

    void moveTo(AtmState next) {
        state = next;
    }

    void retain(String cardNumber) {
        retainedCards.add(cardNumber);
    }

    private static long requirePositive(long cents) {
        if (cents <= 0) {
            throw new IllegalArgumentException("An amount must be positive: " + cents);
        }
        return cents;
    }
}
