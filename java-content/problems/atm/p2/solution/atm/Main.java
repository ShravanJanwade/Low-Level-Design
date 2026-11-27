package atm;

import atm.bank.InMemoryBank;
import atm.machine.Atm;
import atm.machine.Banknotes;
import atm.machine.CannotDispenseException;
import atm.machine.CashDispenser;
import atm.machine.Denomination;
import java.util.Map;

/** Runs parts 1 and 2: withdrawals come out as notes, largest first, until the notes cannot make the amount. */
public final class Main {
    public static void main(String[] args) {
        InMemoryBank bank = new InMemoryBank();
        bank.openAccount("ACC-1", 50_000);
        bank.issueCard("4000-0001", "1234", "ACC-1");
        Banknotes loaded = new Banknotes(Map.of(Denomination.FIFTY, 2, Denomination.TWENTY, 3, Denomination.TEN, 4));
        Atm atm = new Atm(bank, new CashDispenser(loaded));

        atm.insertCard("4000-0001");
        atm.enterPin("1234");
        System.out.println("Loaded: " + atm.notesLeft());
        atm.withdraw(8_000);
        System.out.println("Withdraw $80.00: " + atm.takeCash());
        atm.withdraw(11_000);
        System.out.println("Withdraw $110.00: " + atm.takeCash());
        System.out.println("Notes left: " + atm.notesLeft());
        try {
            atm.withdraw(2_000);
        } catch (CannotDispenseException e) {
            System.out.println("Withdraw $20.00 is refused: " + e.getMessage());
        }
        System.out.println("Balance, unchanged by the refusal: " + dollars(atm.balance()));
    }

    private static String dollars(long cents) {
        return String.format("$%,d.%02d", cents / 100, cents % 100);
    }
}
