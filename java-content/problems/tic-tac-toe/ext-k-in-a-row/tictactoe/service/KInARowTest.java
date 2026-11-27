package tictactoe.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import tictactoe.model.GameStatus;
import tictactoe.model.Mark;
import tictactoe.model.Player;

@DisplayName("K in a row")
class KInARowTest {
    private final Player ana = new Player("Ana", Mark.X);
    private final Player bo = new Player("Bo", Mark.O);

    @Test
    @DisplayName("four in a row win a 6x6 game that needs four")
    void fourInARow() {
        Game game = new Game(6, 4, ana, bo);

        assertEquals(GameStatus.X_WON, play(game, 2, 1, 0, 0, 2, 2, 0, 1, 2, 3, 0, 2, 2, 4));
    }

    @Test
    @DisplayName("four on a diagonal win too, away from the main diagonal")
    void diagonalRun() {
        Game game = new Game(6, 4, ana, bo);

        assertEquals(GameStatus.O_WON, play(game, 0, 0, 1, 2, 0, 1, 2, 3, 0, 2, 3, 4, 5, 5, 4, 5));
    }

    @Test
    @DisplayName("three in a row is not enough when four are needed")
    void threeIsNotEnough() {
        Game game = new Game(6, 4, ana, bo);

        assertEquals(GameStatus.IN_PROGRESS, play(game, 2, 1, 0, 0, 2, 2, 0, 1, 2, 3));
    }

    @Test
    @DisplayName("a win length longer than the board is refused")
    void tooLong() {
        assertThrows(IllegalArgumentException.class, () -> new Game(4, 5, ana, bo));
    }

    private static GameStatus play(Game game, int... cells) {
        GameStatus status = game.status();
        for (int i = 0; i < cells.length; i += 2) {
            status = game.play(cells[i], cells[i + 1]);
        }
        return status;
    }
}
