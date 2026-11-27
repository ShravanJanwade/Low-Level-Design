package dailygrind.shift;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/** Opens the café once the espresso machine, the tills and the menu board are ready. */
public class Main {
    public static void main(String[] args) throws InterruptedException {
        List<String> ready = Collections.synchronizedList(new ArrayList<>());
        List<OpeningJob> jobs =
                List.of(
                        new OpeningJob("espresso", () -> ready.add("espresso machine warm")),
                        new OpeningJob("tills", () -> ready.add("tills synced")),
                        new OpeningJob("menu", () -> ready.add("menu board loaded")));

        new MorningOpening().open(jobs);

        List<String> sorted = new ArrayList<>(ready);
        Collections.sort(sorted);
        System.out.println("Ready before the doors open: " + sorted);
        System.out.println("Doors open");
    }
}
