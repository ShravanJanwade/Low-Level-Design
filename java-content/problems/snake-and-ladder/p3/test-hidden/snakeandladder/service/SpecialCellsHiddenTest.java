package snakeandladder.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.Arrays;
import java.util.Iterator;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import snakeandladder.cell.BoostCell;
import snakeandladder.cell.TrapCell;
import snakeandladder.dice.Dice;
import snakeandladder.model.Board;

@DisplayName("New special cells, part 3, hidden cases")
class SpecialCellsHiddenTest {
    private static final List<String> PLAYERS = List.of("Ana", "Bo");

    @Test
    @DisplayName("a boost needs at least one step")
    void boostNeedsSteps() {
        assertThrows(IllegalArgumentException.class, () -> new BoostCell(0));
    }

    @Test
    @DisplayName("a boost that would carry a token past the last cell is refused when the board is built")
    void boostOffTheBoard() {
        Board.Builder builder = Board.builder(30).place(27, new BoostCell(4));

        assertThrows(IllegalArgumentException.class, builder::build);
    }

    @Test
    @DisplayName("a boost can carry a token onto the last cell, which wins")
    void boostToTheEnd() {
        Board board = Board.builder(30).place(6, new BoostCell(24)).build();
        Game game = new Game(board, rolls(6), PLAYERS);

        game.playTurn();

        assertEquals(Optional.of("Ana"), game.winner());
    }

    @Test
    @DisplayName("a boost's end never triggers another special cell")
    void noChainAfterABoost() {
        Board board = Board.builder(30).place(3, new BoostCell(5)).place(8, new TrapCell()).build();
        Game game = new Game(board, rolls(3), PLAYERS);

        assertEquals(8, game.playTurn().to());
    }

    @Test
    @DisplayName("a trap right after the start still sends the token to 0")
    void trapOnCellOne() {
        Board board = Board.builder(30).place(1, new TrapCell()).build();
        Game game = new Game(board, rolls(1), PLAYERS);

        assertEquals(0, game.playTurn().to());
    }

    private static Dice rolls(Integer... values) {
        Iterator<Integer> next = Arrays.asList(values).iterator();
        return next::next;
    }
}
