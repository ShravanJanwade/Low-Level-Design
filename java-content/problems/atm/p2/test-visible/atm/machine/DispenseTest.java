package atm.machine;

import static atm.machine.Denomination.FIFTY;
import static atm.machine.Denomination.TEN;
import static atm.machine.Denomination.TWENTY;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import atm.bank.InMemoryBank;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Dispensing notes, part 2")
class DispenseTest {
    private static final String CARD = "4000-0001";

    private final InMemoryBank bank = new InMemoryBank();

    private Atm signedIn(Banknotes loaded) {
        bank.openAccount("ACC-1", 50_000);
        bank.issueCard(CARD, "1234", "ACC-1");
        Atm atm = new Atm(bank, new CashDispenser(loaded));
        atm.insertCard(CARD);
        atm.enterPin("1234");
        return atm;
    }

    @Test
    @DisplayName("a withdrawal comes out largest notes first: $80 is one 50, one 20 and one 10")
    void largestNotesFirst() {
        Atm atm = signedIn(new Banknotes(Map.of(FIFTY, 5, TWENTY, 5, TEN, 5)));

        atm.withdraw(8_000);

        assertEquals(new Banknotes(Map.of(FIFTY, 1, TWENTY, 1, TEN, 1)), atm.takeCash());
        assertEquals(new Banknotes(Map.of(FIFTY, 4, TWENTY, 4, TEN, 4)), atm.notesLeft());
        assertEquals(42_000, atm.balance());
    }

    @Test
    @DisplayName("when a denomination runs short, the next one makes up the rest")
    void theNextNotesMakeUpTheRest() {
        Atm atm = signedIn(new Banknotes(Map.of(FIFTY, 1, TWENTY, 5)));

        atm.withdraw(15_000);

        assertEquals(new Banknotes(Map.of(FIFTY, 1, TWENTY, 5)), atm.takeCash());
        assertEquals(Banknotes.none(), atm.notesLeft());
    }

    @Test
    @DisplayName("an amount the notes cannot make is refused, and neither the balance nor the notes change")
    void anImpossibleAmountChangesNothing() {
        Banknotes loaded = new Banknotes(Map.of(TWENTY, 5));
        Atm atm = signedIn(loaded);

        assertThrows(CannotDispenseException.class, () -> atm.withdraw(3_000));

        assertEquals(50_000, atm.balance());
        assertEquals(loaded, atm.notesLeft());
        assertEquals(Banknotes.none(), atm.takeCash());
    }

    @Test
    @DisplayName("the notes wait in the tray until the customer takes them")
    void theTrayHoldsTheNotes() {
        Atm atm = signedIn(new Banknotes(Map.of(FIFTY, 5, TWENTY, 5, TEN, 5)));
        atm.withdraw(5_000);
        atm.withdraw(2_000);

        assertEquals(new Banknotes(Map.of(FIFTY, 1, TWENTY, 1)), atm.takeCash());
        assertEquals(Banknotes.none(), atm.takeCash());
    }
}
