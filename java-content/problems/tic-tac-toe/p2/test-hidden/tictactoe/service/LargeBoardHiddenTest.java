package tictactoe.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import tictactoe.exception.InvalidMoveException;
import tictactoe.model.GameStatus;
import tictactoe.model.LineCounters;
import tictactoe.model.Mark;
import tictactoe.model.Player;

@DisplayName("Game on an N-by-N board, part 2, hidden cases")
class LargeBoardHiddenTest {
    private final Player ana = new Player("Ana", Mark.X);
    private final Player bo = new Player("Bo", Mark.O);

    @Test
    @DisplayName("a board smaller than 3x3 is refused")
    void tooSmall() {
        assertThrows(IllegalArgumentException.class, () -> new Game(2, ana, bo));
    }

    @Test
    @DisplayName("the 3x3 constructor still makes a 3x3 board")
    void classicSize() {
        assertEquals(3, new Game(ana, bo).size());
    }

    @Test
    @DisplayName("a move off a 5x5 board is refused")
    void offTheBoard() {
        Game game = new Game(5, ana, bo);

        assertThrows(InvalidMoveException.class, () -> game.play(5, 0));
        assertEquals(ana, game.currentPlayer());
    }

    @Test
    @DisplayName("the main diagonal of a 4x4 board needs all four of its cells")
    void diagonalNeedsEveryCell() {
        Game game = new Game(4, ana, bo);

        assertEquals(GameStatus.IN_PROGRESS, play(game, 0, 0, 0, 1, 1, 1, 0, 2, 2, 2, 1, 0));
        assertEquals(GameStatus.X_WON, game.play(3, 3));
    }

    @Test
    @DisplayName("a 1,000 by 1,000 game is won by the first full row")
    void hugeBoard() {
        Game game = new Game(1_000, ana, bo);
        GameStatus status = GameStatus.IN_PROGRESS;
        for (int column = 0; column < 1_000 && status == GameStatus.IN_PROGRESS; column++) {
            status = game.play(0, column);
            if (status == GameStatus.IN_PROGRESS) {
                status = game.play(1, column);
            }
        }

        assertEquals(GameStatus.X_WON, status);
    }

    @Test
    @DisplayName("LineCounters refuses a cell off the board")
    void countersOffTheBoard() {
        LineCounters counters = new LineCounters(3);

        assertThrows(IllegalArgumentException.class, () -> counters.record(3, 0, Mark.X));
    }

    @Test
    @DisplayName("LineCounters reports a diagonal only when the move is on it")
    void diagonalOnlyThroughItsCells() {
        LineCounters counters = new LineCounters(3);
        counters.record(0, 0, Mark.X);
        counters.record(1, 1, Mark.X);

        assertFalse(counters.record(1, 0, Mark.X));
        assertTrue(counters.record(2, 2, Mark.X));
    }

    private static GameStatus play(Game game, int... cells) {
        GameStatus status = game.status();
        for (int i = 0; i < cells.length; i += 2) {
            status = game.play(cells[i], cells[i + 1]);
        }
        return status;
    }
}
