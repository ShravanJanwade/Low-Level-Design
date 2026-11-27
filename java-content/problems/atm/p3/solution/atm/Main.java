package atm;

import atm.bank.DailyLimitExceededException;
import atm.bank.InMemoryBank;
import atm.machine.Atm;
import atm.machine.Banknotes;
import atm.machine.CashDispenser;
import atm.machine.Denomination;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;

/** Runs all three parts: two ATMs on one joint account at the same moment, and a daily limit that starts again at midnight. */
public final class Main {
    private static final Banknotes LOADED =
            new Banknotes(Map.of(Denomination.FIFTY, 40, Denomination.TWENTY, 50, Denomination.TEN, 50));

    public static void main(String[] args) throws InterruptedException {
        ManualClock clock = new ManualClock(Instant.parse("2026-03-02T09:00:00Z"));
        InMemoryBank bank = new InMemoryBank(clock);
        bank.openAccount("JOINT-7", 100_000, 50_000);
        bank.issueCard("4000-0007", "1111", "JOINT-7");
        bank.issueCard("4000-0008", "2222", "JOINT-7");
        Atm downtown = signedIn(bank, "4000-0007", "1111");
        Atm airport = signedIn(bank, "4000-0008", "2222");

        AtomicInteger paid = new AtomicInteger();
        AtomicInteger refused = new AtomicInteger();
        List<Thread> customers = new ArrayList<>();
        for (Atm atm : List.of(downtown, airport)) {
            Thread customer = new Thread(() -> {
                try {
                    atm.withdraw(30_000);
                    paid.incrementAndGet();
                } catch (DailyLimitExceededException e) {
                    refused.incrementAndGet();
                }
            });
            customers.add(customer);
            customer.start();
        }
        for (Thread customer : customers) {
            customer.join();
        }
        System.out.println("Two ATMs ask for $300.00 from one joint account at once: " + paid + " paid, " + refused
                + " refused by the $500.00 daily limit");
        System.out.println("Balance: " + dollars(downtown.balance()));
        downtown.takeCash();
        airport.takeCash();

        clock.advance(Duration.ofHours(15));
        airport.withdraw(30_000);
        System.out.println("After midnight the limit starts again: " + airport.takeCash() + ", balance " + dollars(airport.balance()));
    }

    private static Atm signedIn(InMemoryBank bank, String cardNumber, String pin) {
        Atm atm = new Atm(bank, new CashDispenser(LOADED));
        atm.insertCard(cardNumber);
        atm.enterPin(pin);
        return atm;
    }

    private static String dollars(long cents) {
        return String.format("$%,d.%02d", cents / 100, cents % 100);
    }
}
