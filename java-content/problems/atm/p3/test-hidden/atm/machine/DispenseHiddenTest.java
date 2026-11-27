package atm.machine;

import static atm.machine.Denomination.FIFTY;
import static atm.machine.Denomination.TEN;
import static atm.machine.Denomination.TWENTY;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import atm.bank.InMemoryBank;
import atm.bank.InsufficientFundsException;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Dispensing notes, part 2, hidden cases")
class DispenseHiddenTest {
    private static final String CARD = "4000-0001";

    private final InMemoryBank bank = new InMemoryBank();

    private Atm signedIn(long balanceCents, Banknotes loaded) {
        bank.openAccount("ACC-1", balanceCents);
        bank.issueCard(CARD, "1234", "ACC-1");
        Atm atm = new Atm(bank, new CashDispenser(loaded));
        atm.insertCard(CARD);
        atm.enterPin("1234");
        return atm;
    }

    @Test
    @DisplayName("if the bank refuses, no notes leave the ATM")
    void aRefusalKeepsTheNotes() {
        Banknotes loaded = new Banknotes(Map.of(FIFTY, 5, TWENTY, 5, TEN, 5));
        Atm atm = signedIn(10_000, loaded);

        assertThrows(InsufficientFundsException.class, () -> atm.withdraw(15_000));

        assertEquals(loaded, atm.notesLeft());
        assertEquals(Banknotes.none(), atm.takeCash());
        assertEquals(10_000, atm.balance());
    }

    @Test
    @DisplayName("planning a payout hands out nothing")
    void planningChangesNothing() {
        Banknotes loaded = new Banknotes(Map.of(FIFTY, 2, TWENTY, 2, TEN, 2));
        CashDispenser cash = new CashDispenser(loaded);

        assertEquals(Optional.of(new Banknotes(Map.of(FIFTY, 1, TWENTY, 1, TEN, 1))), cash.plan(8_000));
        assertEquals(Optional.of(new Banknotes(Map.of(FIFTY, 1, TWENTY, 1, TEN, 1))), cash.plan(8_000));

        assertEquals(loaded, cash.notesLeft());
    }

    @Test
    @DisplayName("each link hands out as many of its notes as it can without going over")
    void eachLinkTakesWhatItCan() {
        CashDispenser cash = new CashDispenser(new Banknotes(Map.of(FIFTY, 3, TWENTY, 1, TEN, 5)));

        assertEquals(Optional.of(new Banknotes(Map.of(FIFTY, 3, TWENTY, 1))), cash.plan(17_000));
        assertEquals(Optional.of(new Banknotes(Map.of(FIFTY, 3, TWENTY, 1, TEN, 5))), cash.plan(22_000));
        assertEquals(Optional.empty(), cash.plan(23_000));
    }

    @Test
    @DisplayName("an ATM with no notes refuses every withdrawal")
    void noNotesNoCash() {
        Atm atm = signedIn(50_000, Banknotes.none());

        assertThrows(CannotDispenseException.class, () -> atm.withdraw(1_000));

        assertEquals(50_000, atm.balance());
    }

    @Test
    @DisplayName("an amount that is not a whole number of tens cannot be dispensed")
    void onlyWholeTens() {
        Atm atm = signedIn(50_000, new Banknotes(Map.of(FIFTY, 5, TWENTY, 5, TEN, 5)));

        assertThrows(CannotDispenseException.class, () -> atm.withdraw(1_500));
        assertThrows(CannotDispenseException.class, () -> atm.withdraw(2_001));

        assertEquals(50_000, atm.balance());
    }

    @Test
    @DisplayName("dispensing notes the ATM does not hold is refused, and hands out nothing")
    void dispensingTooManyIsRefused() {
        Banknotes loaded = new Banknotes(Map.of(FIFTY, 2, TEN, 1));
        CashDispenser cash = new CashDispenser(loaded);

        assertThrows(IllegalStateException.class, () -> cash.dispense(new Banknotes(Map.of(TEN, 1, FIFTY, 3))));

        assertEquals(loaded, cash.notesLeft());
    }

    @Test
    @DisplayName("the dispenser reports exactly the notes it has left")
    void notesLeftAfterSeveralWithdrawals() {
        Atm atm = signedIn(50_000, new Banknotes(Map.of(FIFTY, 2, TWENTY, 3, TEN, 4)));

        atm.withdraw(8_000);
        atm.withdraw(11_000);

        assertEquals(Banknotes.of(TEN, 1), atm.notesLeft());
        assertEquals(new Banknotes(Map.of(FIFTY, 2, TWENTY, 3, TEN, 3)), atm.takeCash());
        assertEquals(31_000, atm.balance());
    }
}
