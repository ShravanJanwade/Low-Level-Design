package dailygrind.board;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Barista board")
class OrderTest {
    @Test
    @DisplayName("the board counts drinks from the till and the app together")
    void countsFromEverySeller() {
        DrinkTally tally = new DrinkTally();
        BaristaBoard board = new BaristaBoard(tally);

        new Till(tally).ring("latte");
        new OrderApp(tally).order("latte");
        new OrderApp(tally).order("mocha");

        assertEquals("{latte=2, mocha=1}", board.render());
    }

    @Test
    @DisplayName("an empty board shows no drinks")
    void emptyBoard() {
        assertEquals("{}", new BaristaBoard(new DrinkTally()).render());
    }
}
