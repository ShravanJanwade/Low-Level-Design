import java.util.concurrent.atomic.AtomicInteger;

public class Main {
    public static void main(String[] args) {
        AtomicInteger stock = new AtomicInteger(5);

        System.out.println(stock.compareAndSet(5, 4));
        System.out.println(stock.compareAndSet(5, 3));
        System.out.println(stock.get());
        System.out.println(stock.getAndIncrement());
        System.out.println(stock.incrementAndGet());
        System.out.println(stock.updateAndGet(n -> n * 2));
    }
}
