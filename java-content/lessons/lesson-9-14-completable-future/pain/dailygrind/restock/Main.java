package dailygrind.restock;

import java.util.List;
import java.util.concurrent.ExecutionException;

/** Restocks three beans one after another; the second has no quote today. */
public class Main {
    public static void main(String[] args) throws InterruptedException {
        FakeRoaster roaster = new FakeRoaster();
        RestockJob job = new RestockJob(roaster);

        try {
            job.restock(List.of("ethiopia", "decaf", "colombia")).forEach(System.out::println);
        } catch (ExecutionException failed) {
            System.out.println("The job stopped: " + failed.getCause().getMessage());
        }
        System.out.println("Orders placed: " + roaster.ordersPlaced() + " of 3");
    }
}
