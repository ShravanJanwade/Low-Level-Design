import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

public class Main {
    public static void main(String[] args) {
        Map<String, Object> locks = new ConcurrentHashMap<>();
        AtomicInteger made = new AtomicInteger();

        Object first = locks.computeIfAbsent("jazz", show -> newLock(made));
        Object again = locks.computeIfAbsent("jazz", show -> newLock(made));
        System.out.println(first == again);
        System.out.println(made.get());

        Object before = locks.putIfAbsent("poetry", newLock(made));
        Object kept = locks.putIfAbsent("poetry", newLock(made));
        System.out.println(before == null);
        System.out.println(made.get());
        System.out.println(kept == locks.get("poetry"));
    }

    private static Object newLock(AtomicInteger made) {
        made.incrementAndGet();
        return new Object();
    }
}
