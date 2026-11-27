package snakeandladder.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import snakeandladder.dice.SumOfDice;
import snakeandladder.model.Board;

@DisplayName("Configurable boards and several dice, part 2, hidden cases")
class BoardBuilderHiddenTest {
    @Test
    @DisplayName("a board needs at least 10 cells")
    void minimumSize() {
        assertThrows(IllegalArgumentException.class, () -> Board.builder(9));
    }

    @Test
    @DisplayName("no special cell may sit on the start or on the last cell")
    void notOnTheEnds() {
        assertThrows(IllegalArgumentException.class, () -> Board.builder(30).place(0, landedOn -> 5));
        assertThrows(IllegalArgumentException.class, () -> Board.builder(30).place(30, landedOn -> 5));
    }

    @Test
    @DisplayName("a cell that would send a token off the board is refused when the board is built")
    void offTheBoard() {
        Board.Builder builder = Board.builder(30).place(25, landedOn -> landedOn + 10);

        assertThrows(IllegalArgumentException.class, builder::build);
    }

    @Test
    @DisplayName("two special cells cannot share a position")
    void onePerPosition() {
        assertThrows(IllegalArgumentException.class, () -> Board.builder(30).snake(10, 2).ladder(10, 20));
    }

    @Test
    @DisplayName("a snake on a small board must still go down")
    void snakeGoesDown() {
        assertThrows(IllegalArgumentException.class, () -> Board.builder(30).snake(5, 8));
    }

    @Test
    @DisplayName("SumOfDice needs at least one die")
    void atLeastOneDie() {
        assertThrows(IllegalArgumentException.class, () -> new SumOfDice(List.of()));
    }

    @Test
    @DisplayName("the classic constructor still builds a 100-cell board")
    void classicSize() {
        assertEquals(100, new Board(Map.of(), Map.of()).size());
    }
}
