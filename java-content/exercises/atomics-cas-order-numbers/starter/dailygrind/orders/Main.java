package dailygrind.orders;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/** Three orders, then four tills taking a thousand more numbers at the same moment. */
public class Main {
    public static void main(String[] args) throws InterruptedException {
        Clock morning = Clock.fixed(Instant.parse("2026-11-23T08:00:00Z"), ZoneOffset.UTC);
        OrderNumbers numbers = new OrderNumbers(morning);
        System.out.println("First three: " + numbers.next() + ", " + numbers.next() + ", " + numbers.next());

        List<List<OrderNumber>> perTill = new ArrayList<>();
        List<Thread> tills = new ArrayList<>();
        for (int t = 0; t < 4; t++) {
            List<OrderNumber> mine = new ArrayList<>(); // only this till's thread adds to it
            perTill.add(mine);
            Thread till =
                    new Thread(
                            () -> {
                                for (int i = 0; i < 250; i++) {
                                    mine.add(numbers.next());
                                }
                            });
            tills.add(till);
            till.start();
        }
        for (Thread till : tills) {
            till.join();
        }

        Set<OrderNumber> handedOut = new HashSet<>();
        perTill.forEach(handedOut::addAll);
        System.out.println("Four tills took " + handedOut.size() + " different numbers");
        System.out.println("The next order is " + numbers.next());
    }
}
