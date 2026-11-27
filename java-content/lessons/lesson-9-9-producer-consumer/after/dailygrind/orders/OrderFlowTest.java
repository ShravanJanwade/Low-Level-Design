package dailygrind.orders;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

import java.util.List;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.BlockingQueue;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Order flow")
class OrderFlowTest {
    @Test
    @DisplayName("the barista makes orders in the order they were placed")
    void makesOrdersInOrder() throws InterruptedException {
        BlockingQueue<Order> counter = new ArrayBlockingQueue<>(5);
        Till till = new Till(counter);
        Barista barista = new Barista(counter);

        till.placeOrder("latte");
        till.placeOrder("mocha");
        till.close();
        barista.run();

        assertEquals(List.of(new Order(1, "latte"), new Order(2, "mocha")), barista.made());
    }

    @Test
    @DisplayName("a barista on its own thread stops at the poison pill")
    void stopsAtThePoisonPill() throws InterruptedException {
        BlockingQueue<Order> counter = new ArrayBlockingQueue<>(5);
        Till till = new Till(counter);
        Barista barista = new Barista(counter);
        Thread bar = new Thread(barista);
        bar.setDaemon(true);
        bar.start();

        till.placeOrder("tea");
        till.close();
        bar.join(5_000);

        assertFalse(bar.isAlive(), "the barista should stop once it takes the pill");
        assertEquals(List.of(new Order(1, "tea")), barista.made());
    }
}
