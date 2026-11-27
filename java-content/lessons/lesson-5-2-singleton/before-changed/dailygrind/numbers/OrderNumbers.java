package dailygrind.numbers;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/** One order-number counter per shop, shared by that shop's tills through forShop(). */
public final class OrderNumbers {
    private static final Map<String, OrderNumbers> BY_SHOP = new ConcurrentHashMap<>();

    private final AtomicInteger last = new AtomicInteger();

    private OrderNumbers() {}

    public static OrderNumbers forShop(String shop) {
        return BY_SHOP.computeIfAbsent(shop, name -> new OrderNumbers());
    }

    public int next() {
        return last.incrementAndGet();
    }
}
