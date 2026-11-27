import java.util.ArrayDeque;
import java.util.Queue;

public class Main {
    public static void main(String[] args) {
        Queue<Runnable> outbox = new ArrayDeque<>();
        System.out.println("till: placeOrder");
        placeOrder(outbox);
        System.out.println("till: print receipt");
        while (!outbox.isEmpty()) {
            outbox.poll().run();
        }
    }

    static void placeOrder(Queue<Runnable> outbox) {
        System.out.println("service: charge card");
        outbox.add(() -> System.out.println("notifier: text sent"));
        System.out.println("service: return");
    }
}
