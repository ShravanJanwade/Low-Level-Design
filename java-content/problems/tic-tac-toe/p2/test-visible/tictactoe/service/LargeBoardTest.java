package tictactoe.service;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import tictactoe.model.GameStatus;
import tictactoe.model.Mark;
import tictactoe.model.Player;

@DisplayName("Game on an N-by-N board, part 2")
class LargeBoardTest {
    private final Player ana = new Player("Ana", Mark.X);
    private final Player bo = new Player("Bo", Mark.O);

    @Test
    @DisplayName("a 4x4 game is not won by three in a row")
    void threeIsNotEnough() {
        Game game = new Game(4, ana, bo);

        assertEquals(GameStatus.IN_PROGRESS, play(game, 0, 0, 1, 0, 0, 1, 1, 1, 0, 2));
        assertEquals(4, game.size());
    }

    @Test
    @DisplayName("four X marks across a row win a 4x4 game")
    void fourInARow() {
        Game game = new Game(4, ana, bo);

        assertEquals(GameStatus.X_WON, play(game, 0, 0, 1, 0, 0, 1, 1, 1, 0, 2, 1, 2, 0, 3));
    }

    @Test
    @DisplayName("five O marks down a column win a 5x5 game")
    void fiveInAColumn() {
        Game game = new Game(5, ana, bo);

        GameStatus status = play(game, 0, 0, 0, 4, 1, 0, 1, 4, 2, 0, 2, 4, 3, 1, 3, 4, 4, 1, 4, 4);

        assertEquals(GameStatus.O_WON, status);
    }

    @Test
    @DisplayName("the anti-diagonal wins a 4x4 game")
    void antiDiagonal() {
        Game game = new Game(4, ana, bo);

        assertEquals(GameStatus.X_WON, play(game, 0, 3, 0, 0, 1, 2, 1, 0, 2, 1, 2, 0, 3, 0));
    }

    @Test
    @DisplayName("a 4x4 board filled with no full line is a draw")
    void draw() {
        Game game = new Game(4, ana, bo);

        GameStatus status = play(game,
                0, 0, 0, 2, 0, 1, 0, 3, 1, 2, 1, 0, 1, 3, 1, 1,
                2, 0, 2, 2, 2, 1, 2, 3, 3, 2, 3, 0, 3, 3, 3, 1);

        assertEquals(GameStatus.DRAW, status);
    }

    private static GameStatus play(Game game, int... cells) {
        GameStatus status = game.status();
        for (int i = 0; i < cells.length; i += 2) {
            status = game.play(cells[i], cells[i + 1]);
        }
        return status;
    }
}
