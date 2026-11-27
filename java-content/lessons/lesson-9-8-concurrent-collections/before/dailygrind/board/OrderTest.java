package dailygrind.board;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.Collections;
import java.util.HashMap;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Barista board")
class OrderTest {
    @Test
    @DisplayName("the board counts drinks from the till and the app together")
    void countsFromEverySeller() {
        Map<String, Integer> orders = Collections.synchronizedMap(new HashMap<>());
        BaristaBoard board = new BaristaBoard(orders);

        new Till(orders).ring("latte");
        new OrderApp(orders).order("latte");
        new OrderApp(orders).order("mocha");

        assertEquals("{latte=2, mocha=1}", board.render());
    }

    @Test
    @DisplayName("an empty board shows no drinks")
    void emptyBoard() {
        Map<String, Integer> orders = Collections.synchronizedMap(new HashMap<>());

        assertEquals("{}", new BaristaBoard(orders).render());
    }
}
