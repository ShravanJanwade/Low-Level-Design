package atm;

import atm.bank.InMemoryBank;
import atm.bank.InsufficientFundsException;
import atm.machine.Atm;

/** Runs part 1: one customer's session, then a customer who forgets their PIN. */
public final class Main {
    public static void main(String[] args) {
        InMemoryBank bank = new InMemoryBank();
        bank.openAccount("ACC-1", 50_000);
        bank.issueCard("4000-0001", "1234", "ACC-1");
        Atm atm = new Atm(bank);

        atm.insertCard("4000-0001");
        System.out.println("PIN 9999 accepted: " + atm.enterPin("9999") + "; status " + atm.status());
        System.out.println("PIN 1234 accepted: " + atm.enterPin("1234") + "; status " + atm.status());
        System.out.println("Balance: " + dollars(atm.balance()));
        atm.withdraw(12_000);
        atm.deposit(5_000);
        System.out.println("After withdrawing $120.00 and depositing $50.00: " + dollars(atm.balance()));
        try {
            atm.withdraw(100_000);
        } catch (InsufficientFundsException e) {
            System.out.println("Withdrawing $1,000.00 is refused: " + e.getMessage());
        }
        atm.ejectCard();
        System.out.println("Card ejected; status " + atm.status());

        atm.insertCard("4000-0001");
        for (String guess : new String[] {"0000", "1111", "2222"}) {
            atm.enterPin(guess);
        }
        System.out.println("Three wrong PINs: the ATM keeps " + atm.retainedCards() + "; status " + atm.status());
    }

    private static String dollars(long cents) {
        return String.format("$%,d.%02d", cents / 100, cents % 100);
    }
}
