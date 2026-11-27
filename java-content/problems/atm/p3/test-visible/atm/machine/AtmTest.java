package atm.machine;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import atm.bank.InMemoryBank;
import atm.bank.InsufficientFundsException;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Atm, part 1")
class AtmTest {
    private static final String CARD = "4000-0001";
    private static final Banknotes PLENTY =
            new Banknotes(Map.of(Denomination.FIFTY, 100, Denomination.TWENTY, 100, Denomination.TEN, 100));

    private final InMemoryBank bank = new InMemoryBank();
    private Atm atm;

    @BeforeEach
    void openAnAccount() {
        bank.openAccount("ACC-1", 50_000);
        bank.issueCard(CARD, "1234", "ACC-1");
        atm = newAtm();
    }

    private Atm newAtm() {
        return new Atm(bank, new CashDispenser(PLENTY));
    }

    @Test
    @DisplayName("a full session: insert the card, enter the PIN, check the balance, withdraw, deposit and eject")
    void aFullSession() {
        atm.insertCard(CARD);
        assertEquals(AtmStatus.CARD_INSERTED, atm.status());
        assertTrue(atm.enterPin("1234"));
        assertEquals(AtmStatus.AUTHENTICATED, atm.status());
        assertEquals(50_000, atm.balance());

        atm.withdraw(12_000);
        atm.deposit(5_000);

        assertEquals(43_000, atm.balance());
        atm.ejectCard();
        assertEquals(AtmStatus.IDLE, atm.status());
        assertEquals(43_000, bank.balance(CARD));
    }

    @Test
    @DisplayName("a wrong PIN is refused, and the card stays in for another try")
    void aWrongPinAllowsAnotherTry() {
        atm.insertCard(CARD);

        assertFalse(atm.enterPin("9999"));

        assertEquals(AtmStatus.CARD_INSERTED, atm.status());
        assertTrue(atm.enterPin("1234"));
        assertEquals(List.of(), atm.retainedCards());
    }

    @Test
    @DisplayName("three wrong PINs and the ATM keeps the card")
    void threeWrongPinsKeepTheCard() {
        atm.insertCard(CARD);

        assertFalse(atm.enterPin("0000"));
        assertFalse(atm.enterPin("1111"));
        assertFalse(atm.enterPin("2222"));

        assertEquals(AtmStatus.IDLE, atm.status());
        assertEquals(List.of(CARD), atm.retainedCards());
    }

    @Test
    @DisplayName("while the ATM is idle, only inserting a card works")
    void idleAllowsOnlyACard() {
        assertThrows(IllegalStateException.class, () -> atm.enterPin("1234"));
        assertThrows(IllegalStateException.class, atm::balance);
        assertThrows(IllegalStateException.class, () -> atm.withdraw(1_000));
        assertThrows(IllegalStateException.class, () -> atm.deposit(1_000));
        assertThrows(IllegalStateException.class, atm::ejectCard);

        assertEquals(AtmStatus.IDLE, atm.status());
    }

    @Test
    @DisplayName("money moves only after the PIN is checked")
    void moneyWaitsForThePin() {
        atm.insertCard(CARD);

        assertThrows(IllegalStateException.class, atm::balance);
        assertThrows(IllegalStateException.class, () -> atm.withdraw(10_000));
        assertThrows(IllegalStateException.class, () -> atm.deposit(10_000));

        assertEquals(50_000, bank.balance(CARD));
        assertEquals(AtmStatus.CARD_INSERTED, atm.status());
    }

    @Test
    @DisplayName("a withdrawal larger than the balance is refused, and the session goes on")
    void anOverdrawIsRefused() {
        atm.insertCard(CARD);
        atm.enterPin("1234");

        assertThrows(InsufficientFundsException.class, () -> atm.withdraw(60_000));

        assertEquals(50_000, atm.balance());
        assertEquals(AtmStatus.AUTHENTICATED, atm.status());
    }
}
