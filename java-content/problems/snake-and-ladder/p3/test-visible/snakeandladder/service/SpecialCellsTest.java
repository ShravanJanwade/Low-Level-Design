package snakeandladder.service;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.Arrays;
import java.util.Iterator;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import snakeandladder.cell.BoostCell;
import snakeandladder.cell.TrapCell;
import snakeandladder.dice.Dice;
import snakeandladder.model.Board;
import snakeandladder.model.Move;

@DisplayName("New special cells, part 3")
class SpecialCellsTest {
    private static final List<String> PLAYERS = List.of("Ana", "Bo");

    @Test
    @DisplayName("a boost cell carries the token further forward")
    void boost() {
        Board board = Board.builder(30).place(6, new BoostCell(4)).build();
        Game game = new Game(board, rolls(6), PLAYERS);

        assertEquals(new Move("Ana", 6, 0, 6, 10), game.playTurn());
    }

    @Test
    @DisplayName("a trap cell sends the token back to the start")
    void trap() {
        Board board = Board.builder(30).place(5, new TrapCell()).build();
        Game game = new Game(board, rolls(3, 1, 2), PLAYERS);
        game.playTurn();
        game.playTurn();

        Move move = game.playTurn();

        assertEquals(5, move.landedOn());
        assertEquals(0, game.positionOf("Ana"));
    }

    @Test
    @DisplayName("new cells, snakes and ladders all run through the same game loop")
    void mixedBoard() {
        Board board = Board.builder(30)
                .ladder(2, 9)
                .place(4, new BoostCell(8))
                .snake(15, 7)
                .place(11, new TrapCell())
                .build();
        Game game = new Game(board, rolls(2, 4, 2, 3), PLAYERS);

        assertEquals(9, game.playTurn().to());
        assertEquals(12, game.playTurn().to());
        assertEquals(0, game.playTurn().to());
        assertEquals(7, game.playTurn().to());

        assertEquals(0, game.positionOf("Ana"));
        assertEquals(7, game.positionOf("Bo"));
    }

    private static Dice rolls(Integer... values) {
        Iterator<Integer> next = Arrays.asList(values).iterator();
        return next::next;
    }
}
