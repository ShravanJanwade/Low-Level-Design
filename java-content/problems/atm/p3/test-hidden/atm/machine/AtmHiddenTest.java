package atm.machine;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import atm.bank.Bank;
import atm.bank.InMemoryBank;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Atm, part 1, hidden cases")
class AtmHiddenTest {
    private static final String CARD = "4000-0001";
    private static final Banknotes PLENTY =
            new Banknotes(Map.of(Denomination.FIFTY, 100, Denomination.TWENTY, 100, Denomination.TEN, 100));

    private final InMemoryBank bank = new InMemoryBank();
    private Atm atm;

    @BeforeEach
    void openAnAccount() {
        bank.openAccount("ACC-1", 50_000);
        bank.issueCard(CARD, "1234", "ACC-1");
        bank.openAccount("ACC-2", 9_000);
        bank.issueCard("4000-0002", "5678", "ACC-2");
        atm = newAtm(bank);
    }

    private static Atm newAtm(Bank bank) {
        return new Atm(bank, new CashDispenser(PLENTY));
    }

    @Test
    @DisplayName("a second card cannot go in while one is inside")
    void oneCardAtATime() {
        atm.insertCard(CARD);
        assertThrows(IllegalStateException.class, () -> atm.insertCard("4000-0002"));

        atm.enterPin("1234");
        assertThrows(IllegalStateException.class, () -> atm.insertCard("4000-0002"));
        assertEquals(50_000, atm.balance());
    }

    @Test
    @DisplayName("amounts must be positive")
    void amountsMustBePositive() {
        atm.insertCard(CARD);
        atm.enterPin("1234");

        assertThrows(IllegalArgumentException.class, () -> atm.withdraw(0));
        assertThrows(IllegalArgumentException.class, () -> atm.withdraw(-1_000));
        assertThrows(IllegalArgumentException.class, () -> atm.deposit(0));

        assertEquals(50_000, atm.balance());
    }

    @Test
    @DisplayName("a right PIN on the third try still works")
    void theThirdTryCanSucceed() {
        atm.insertCard(CARD);
        atm.enterPin("0000");
        atm.enterPin("1111");

        assertTrue(atm.enterPin("1234"));

        assertEquals(AtmStatus.AUTHENTICATED, atm.status());
        assertEquals(List.of(), atm.retainedCards());
    }

    @Test
    @DisplayName("an unknown card is treated like a wrong PIN, and kept after three tries")
    void anUnknownCardIsKept() {
        atm.insertCard("9999-9999");

        for (int i = 0; i < 3; i++) {
            assertFalse(atm.enterPin("1234"));
        }

        assertEquals(List.of("9999-9999"), atm.retainedCards());
        assertEquals(AtmStatus.IDLE, atm.status());
    }

    @Test
    @DisplayName("after keeping a card, the ATM is ready for the next customer")
    void readyAfterKeepingACard() {
        atm.insertCard(CARD);
        for (String guess : List.of("0000", "1111", "2222")) {
            atm.enterPin(guess);
        }

        atm.insertCard("4000-0002");

        assertTrue(atm.enterPin("5678"));
        assertEquals(9_000, atm.balance());
    }

    @Test
    @DisplayName("ejecting the card ends the session, so the next customer must enter a PIN again")
    void ejectingEndsTheSession() {
        atm.insertCard(CARD);
        atm.enterPin("1234");
        atm.ejectCard();

        atm.insertCard(CARD);

        assertEquals(AtmStatus.CARD_INSERTED, atm.status());
        assertThrows(IllegalStateException.class, atm::balance);
    }

    @Test
    @DisplayName("wrong PINs do not carry over from one session to the next")
    void wrongPinsStartAgainEachSession() {
        atm.insertCard(CARD);
        atm.enterPin("0000");
        atm.enterPin("1111");
        atm.ejectCard();

        atm.insertCard(CARD);
        atm.enterPin("0000");
        atm.enterPin("1111");

        assertEquals(AtmStatus.CARD_INSERTED, atm.status());
        assertEquals(List.of(), atm.retainedCards());
    }

    @Test
    @DisplayName("the bank checks every PIN; the ATM keeps none")
    void theBankChecksEveryPin() {
        RecordingBank recording = new RecordingBank();
        Atm machine = newAtm(recording);
        machine.insertCard(CARD);

        machine.enterPin("1111");
        machine.enterPin("1234");

        assertEquals(List.of(CARD + " 1111", CARD + " 1234"), recording.pinChecks);
        assertEquals(AtmStatus.AUTHENTICATED, machine.status());
    }

    @Test
    @DisplayName("a null bank, card number or PIN is refused")
    void nullsAreRefused() {
        assertThrows(NullPointerException.class, () -> newAtm(null));
        assertThrows(NullPointerException.class, () -> atm.insertCard(null));
        atm.insertCard(CARD);
        assertThrows(NullPointerException.class, () -> atm.enterPin(null));
        assertEquals(AtmStatus.CARD_INSERTED, atm.status());
    }

    /** A bank that writes down every PIN check, accepts 1234, and holds plenty of money. */
    private static final class RecordingBank implements Bank {
        private final List<String> pinChecks = new ArrayList<>();

        @Override
        public boolean verifyPin(String cardNumber, String pin) {
            pinChecks.add(cardNumber + " " + pin);
            return pin.equals("1234");
        }

        @Override
        public long balance(String cardNumber) {
            return 1_000_000;
        }

        @Override
        public void withdraw(String cardNumber, long cents) {
        }

        @Override
        public void deposit(String cardNumber, long cents) {
        }
    }
}
