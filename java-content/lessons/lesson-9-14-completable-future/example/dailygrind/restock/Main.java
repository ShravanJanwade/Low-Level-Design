package dailygrind.restock;

import java.time.Duration;
import java.util.List;
import java.util.concurrent.CompletableFuture;

/** Restocks four beans at once: two are ordered, one fails, and one roaster never answers. */
public class Main {
    public static void main(String[] args) {
        RestockService service = new RestockService(new FakeRoaster(), Duration.ofMillis(200));

        CompletableFuture<List<String>> report =
                service.restockAll(List.of("ethiopia", "decaf", "colombia", "kenya"));
        System.out.println("Restock started; Main is free while the roasters answer");

        report.join().forEach(System.out::println);
    }
}
