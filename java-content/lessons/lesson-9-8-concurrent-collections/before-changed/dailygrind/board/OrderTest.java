package dailygrind.board;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Barista board")
class OrderTest {
    @Test
    @DisplayName("the board counts drinks from the till and the app together")
    void countsFromEverySeller() {
        ConcurrentMap<String, Integer> orders = new ConcurrentHashMap<>();
        BaristaBoard board = new BaristaBoard(orders);

        new Till(orders).ring("latte");
        new OrderApp(orders).order("latte");
        new OrderApp(orders).order("mocha");

        assertEquals("{latte=2, mocha=1}", board.render());
    }

    @Test
    @DisplayName("an empty board shows no drinks")
    void emptyBoard() {
        ConcurrentMap<String, Integer> orders = new ConcurrentHashMap<>();

        assertEquals("{}", new BaristaBoard(orders).render());
    }
}
