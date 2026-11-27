import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.BlockingQueue;

public class Main {
    public static void main(String[] args) {
        BlockingQueue<String> counter = new ArrayBlockingQueue<>(2);

        System.out.println(counter.offer("latte"));
        System.out.println(counter.offer("mocha"));
        System.out.println(counter.offer("tea"));
        System.out.println(counter.poll());
        System.out.println(counter.offer("tea"));
        System.out.println(counter);
    }
}
