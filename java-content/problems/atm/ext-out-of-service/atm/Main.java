package atm;

import atm.bank.InMemoryBank;
import atm.machine.Atm;
import atm.machine.Banknotes;
import atm.machine.CashDispenser;
import atm.machine.Denomination;
import java.util.Map;

/** The out-of-service extension: one more state, which refuses customers until an operator reopens the ATM. */
public final class Main {
    public static void main(String[] args) {
        InMemoryBank bank = new InMemoryBank();
        bank.openAccount("ACC-1", 50_000);
        bank.issueCard("4000-0001", "1234", "ACC-1");
        Atm atm = new Atm(bank, new CashDispenser(new Banknotes(Map.of(Denomination.TWENTY, 10))));

        atm.insertCard("4000-0001");
        try {
            atm.takeOutOfService();
        } catch (IllegalStateException e) {
            System.out.println("Closing with a customer inside: " + e.getMessage());
        }
        atm.ejectCard();
        atm.takeOutOfService();
        System.out.println("Closed: " + atm.status());
        try {
            atm.insertCard("4000-0001");
        } catch (IllegalStateException e) {
            System.out.println("A customer tries a card: " + e.getMessage());
        }
        atm.returnToService();
        atm.insertCard("4000-0001");
        System.out.println("Reopened, and a card goes in: " + atm.status());
    }
}
