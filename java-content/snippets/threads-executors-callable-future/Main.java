import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

public class Main {
    public static void main(String[] args) throws Exception {
        ExecutorService barista = Executors.newSingleThreadExecutor();
        Future<Integer> shots = barista.submit(() -> 2 + 1);
        Future<?> steam = barista.submit(() -> System.out.println("milk steamed"));

        Integer total = shots.get();
        Object nothing = steam.get();
        System.out.println("shots: " + total);
        System.out.println("steam: " + nothing);
        barista.shutdown();
    }
}
