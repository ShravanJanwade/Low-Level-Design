package tictactoe.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import tictactoe.exception.InvalidMoveException;
import tictactoe.model.GameStatus;
import tictactoe.model.Mark;
import tictactoe.model.Player;

@DisplayName("Game, part 1, hidden cases")
class GameHiddenTest {
    private final Player ana = new Player("Ana", Mark.X);
    private final Player bo = new Player("Bo", Mark.O);

    @Test
    @DisplayName("a new game is in progress with no winner")
    void newGame() {
        Game game = new Game(ana, bo);

        assertEquals(GameStatus.IN_PROGRESS, game.status());
        assertEquals(Optional.empty(), game.winner());
    }

    @Test
    @DisplayName("the anti-diagonal wins the game too")
    void antiDiagonal() {
        Game game = new Game(ana, bo);

        assertEquals(GameStatus.X_WON, play(game, 0, 2, 0, 0, 1, 1, 1, 0, 2, 0));
    }

    @Test
    @DisplayName("a line filled by the last free cell is a win, not a draw")
    void winOnTheLastCell() {
        Game game = new Game(ana, bo);

        GameStatus status = play(game, 0, 0, 0, 1, 1, 2, 0, 2, 2, 0, 1, 0, 2, 1, 1, 1, 2, 2);

        assertEquals(GameStatus.X_WON, status);
    }

    @Test
    @DisplayName("no move is accepted once the game is won")
    void noMoveAfterAWin() {
        Game game = new Game(ana, bo);
        play(game, 0, 0, 1, 0, 0, 1, 1, 1, 0, 2);

        assertThrows(InvalidMoveException.class, () -> game.play(2, 2));
        assertEquals(Optional.empty(), game.markAt(2, 2));
    }

    @Test
    @DisplayName("a move off the board is refused and changes nothing")
    void offTheBoard() {
        Game game = new Game(ana, bo);

        assertThrows(InvalidMoveException.class, () -> game.play(3, 0));
        assertThrows(InvalidMoveException.class, () -> game.play(0, -1));
        assertEquals(ana, game.currentPlayer());
    }

    @Test
    @DisplayName("two players with the same mark are refused")
    void sameMark() {
        assertThrows(IllegalArgumentException.class, () -> new Game(ana, new Player("Cy", Mark.X)));
    }

    @Test
    @DisplayName("a missing player is refused")
    void missingPlayer() {
        assertThrows(NullPointerException.class, () -> new Game(ana, null));
    }

    @Test
    @DisplayName("the player passed first moves first, whatever their mark")
    void oCanMoveFirst() {
        Game game = new Game(bo, ana);

        game.play(0, 0);

        assertEquals(Optional.of(Mark.O), game.markAt(0, 0));
        assertEquals(ana, game.currentPlayer());
    }

    private static GameStatus play(Game game, int... cells) {
        GameStatus status = game.status();
        for (int i = 0; i < cells.length; i += 2) {
            status = game.play(cells[i], cells[i + 1]);
        }
        return status;
    }
}
