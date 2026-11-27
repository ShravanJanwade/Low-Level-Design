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
    private final CashDispenser cash;
    private final List<String> retainedCards = new ArrayList<>();
    private AtmState state = new IdleState();
    private Banknotes tray = Banknotes.none();

    public Atm(Bank bank, CashDispenser cash) {
        this.bank = Objects.requireNonNull(bank, "bank");
        this.cash = Objects.requireNonNull(cash, "cash");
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

    /** Takes the money from the account and puts the notes in the tray, largest notes first. */
    public void withdraw(long cents) {
        state.withdraw(this, requirePositive(cents));
    }

    public void deposit(long cents) {
        state.deposit(this, requirePositive(cents));
    }

    public void ejectCard() {
        state.ejectCard(this);
    }

    /** For an operator: closes an idle ATM, for maintenance or a refill. */
    public void takeOutOfService() {
        state.takeOutOfService(this);
    }

    /** For an operator: reopens a closed ATM. */
    public void returnToService() {
        state.returnToService(this);
    }

    public AtmStatus status() {
        return state.status();
    }

    /** The cards this ATM has kept after too many wrong PINs, oldest first. */
    public List<String> retainedCards() {
        return List.copyOf(retainedCards);
    }

    /** Empties the tray: the notes withdrawn since the customer last took cash. */
    public Banknotes takeCash() {
        Banknotes taken = tray;
        tray = Banknotes.none();
        return taken;
    }

    public Banknotes notesLeft() {
        return cash.notesLeft();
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

    /** Plans the notes first, then takes the money from the account, and only then hands the notes out. */
    void payOut(String cardNumber, long cents) {
        Banknotes notes = cash.plan(cents)
                .orElseThrow(() -> new CannotDispenseException("This ATM cannot make " + dollars(cents) + " from its notes"));
        bank.withdraw(cardNumber, cents);
        cash.dispense(notes);
        tray = tray.plus(notes);
    }

    private static long requirePositive(long cents) {
        if (cents <= 0) {
            throw new IllegalArgumentException("An amount must be positive: " + cents);
        }
        return cents;
    }

    private static String dollars(long cents) {
        return String.format("$%,d.%02d", cents / 100, cents % 100);
    }
}
