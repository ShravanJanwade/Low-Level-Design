package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Order flow")
class OrderFlowTest {
    @Test
    @DisplayName("the barista makes orders in the order they were placed")
    void makesOrdersInOrder() throws InterruptedException {
        List<Order> rail = new ArrayList<>();
        Till till = new Till(rail);
        Barista barista = new Barista(rail);

        till.placeOrder("latte");
        till.placeOrder("mocha");
        barista.makeNext();
        barista.makeNext();

        assertEquals(List.of(new Order(1, "latte"), new Order(2, "mocha")), barista.made());
    }

    @Test
    @DisplayName("a barista on its own thread makes an order placed after it started")
    void baristaOnItsOwnThread() throws InterruptedException {
        List<Order> rail = new ArrayList<>();
        Till till = new Till(rail);
        Barista barista = new Barista(rail);
        Thread bar = new Thread(() -> makeOne(barista));
        bar.setDaemon(true);
        bar.start();

        till.placeOrder("tea");
        bar.join(5_000);

        assertEquals(List.of(new Order(1, "tea")), barista.made());
    }

    private static void makeOne(Barista barista) {
        try {
            barista.makeNext();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
