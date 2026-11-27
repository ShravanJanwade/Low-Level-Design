package tictactoe.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import tictactoe.model.GameStatus;
import tictactoe.model.Mark;
import tictactoe.model.Player;
import tictactoe.model.Position;

@DisplayName("Undo and strategies, part 3")
class UndoTest {
    private final Player ana = new Player("Ana", Mark.X);
    private final Player bo = new Player("Bo", Mark.O);

    @Test
    @DisplayName("undo takes back the last move and gives that player the turn again")
    void undoLastMove() {
        Game game = new Game(ana, bo);
        game.play(0, 0);
        game.play(1, 1);

        game.undo();

        assertEquals(Optional.empty(), game.markAt(1, 1));
        assertEquals(Optional.of(Mark.X), game.markAt(0, 0));
        assertEquals(bo, game.currentPlayer());
    }

    @Test
    @DisplayName("undo after a win reopens the game for the player who won")
    void undoAWin() {
        Game game = new Game(ana, bo);
        play(game, 0, 0, 1, 0, 0, 1, 1, 1, 0, 2);

        game.undo();

        assertEquals(GameStatus.IN_PROGRESS, game.status());
        assertEquals(Optional.empty(), game.winner());
        assertEquals(ana, game.currentPlayer());
        assertEquals(GameStatus.IN_PROGRESS, game.play(2, 2));
    }

    @Test
    @DisplayName("undo with no move to take back is refused")
    void nothingToUndo() {
        Game game = new Game(ana, bo);

        assertThrows(IllegalStateException.class, game::undo);
    }

    @Test
    @DisplayName("playTurn plays the strategy's choice for the current player")
    void playTurnUsesTheStrategy() {
        Game game = new Game(ana, bo);

        game.playTurn((board, mark) -> new Position(2, 2));

        assertEquals(Optional.of(Mark.X), game.markAt(2, 2));
        assertEquals(bo, game.currentPlayer());
    }

    private static GameStatus play(Game game, int... cells) {
        GameStatus status = game.status();
        for (int i = 0; i < cells.length; i += 2) {
            status = game.play(cells[i], cells[i + 1]);
        }
        return status;
    }
}
