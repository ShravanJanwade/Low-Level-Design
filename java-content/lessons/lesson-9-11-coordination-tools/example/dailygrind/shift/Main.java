package dailygrind.shift;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.BrokenBarrierException;

/** Opens the café once its jobs are done, then closes it two evenings running with three tills. */
public class Main {
    /** Each till's takings in cents: one row per till, one column per evening. */
    private static final long[][] TAKINGS = {{31_250, 28_900}, {27_500, 30_150}, {22_500, 25_000}};

    public static void main(String[] args) throws InterruptedException {
        List<String> ready = Collections.synchronizedList(new ArrayList<>());
        List<OpeningJob> jobs =
                List.of(
                        new OpeningJob("espresso", () -> ready.add("espresso machine warm")),
                        new OpeningJob("tills", () -> ready.add("tills synced")),
                        new OpeningJob("menu", () -> ready.add("menu board loaded")));
        boolean onTime = new MorningOpening().open(jobs);
        List<String> sorted = new ArrayList<>(ready);
        Collections.sort(sorted);
        System.out.println("All opening jobs done in time: " + onTime + " " + sorted);

        ClosingCount closing = new ClosingCount(TAKINGS.length);
        List<Thread> tills = new ArrayList<>();
        for (int till = 0; till < TAKINGS.length; till++) {
            int number = till;
            tills.add(new Thread(() -> countEveryEvening(closing, number)));
        }
        tills.forEach(Thread::start);
        for (Thread till : tills) {
            till.join();
        }
        System.out.println("Takings per evening: " + closing.eveningTotals().stream().map(Main::dollars).toList());
    }

    private static void countEveryEvening(ClosingCount closing, int till) {
        try {
            for (long cents : TAKINGS[till]) {
                closing.tillCounted(till, cents);
            }
        } catch (InterruptedException | BrokenBarrierException e) {
            Thread.currentThread().interrupt();
        }
    }

    private static String dollars(long cents) {
        return String.format("$%d.%02d", cents / 100, cents % 100);
    }
}
