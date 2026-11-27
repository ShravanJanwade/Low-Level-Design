package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Order numbers")
class OrderNumbersTest {
    @Test
    @DisplayName("eight tills taking orders at once never share a number")
    void noSharedNumbers() throws InterruptedException {
        OrderNumbers numbers = new OrderNumbers();
        Set<Integer> seen = ConcurrentHashMap.newKeySet();

        StartingGate.race(
                8,
                () -> {
                    for (int order = 0; order < 1_000; order++) {
                        seen.add(numbers.next());
                    }
                });

        assertEquals(8_000, seen.size());
    }
}
