package tictactoe.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import tictactoe.model.GameStatus;
import tictactoe.model.Mark;
import tictactoe.model.Player;

@DisplayName("Redo")
class RedoTest {
    private final Player ana = new Player("Ana", Mark.X);
    private final Player bo = new Player("Bo", Mark.O);

    @Test
    @DisplayName("redo plays an undone winning move again")
    void redoAWin() {
        Game game = new Game(ana, bo);
        game.play(0, 0);
        game.play(1, 0);
        game.play(0, 1);
        game.play(1, 1);
        game.play(0, 2);
        game.undo();

        assertEquals(GameStatus.X_WON, game.redo());
        assertEquals(Optional.of(Mark.X), game.markAt(0, 2));
    }

    @Test
    @DisplayName("a new move clears what could be redone")
    void newMoveClearsRedo() {
        Game game = new Game(ana, bo);
        game.play(0, 0);
        game.undo();
        game.play(2, 2);

        assertThrows(IllegalStateException.class, game::redo);
    }
}
