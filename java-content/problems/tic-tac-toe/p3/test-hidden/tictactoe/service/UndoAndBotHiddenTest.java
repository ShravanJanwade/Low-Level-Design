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
import tictactoe.model.Position;
import tictactoe.strategy.RuleBasedBot;

@DisplayName("Undo and strategies, part 3, hidden cases")
class UndoAndBotHiddenTest {
    private final Player ana = new Player("Ana", Mark.X);
    private final Player bo = new Player("Bo", Mark.O);
    private final RuleBasedBot bot = new RuleBasedBot();

    @Test
    @DisplayName("undoing every move leaves an empty board with the first player to move")
    void undoEverything() {
        Game game = new Game(ana, bo);
        play(game, 0, 0, 1, 1, 2, 2);

        game.undo();
        game.undo();
        game.undo();

        for (int row = 0; row < 3; row++) {
            for (int column = 0; column < 3; column++) {
                assertEquals(Optional.empty(), game.markAt(row, column));
            }
        }
        assertEquals(ana, game.currentPlayer());
        assertThrows(IllegalStateException.class, game::undo);
    }

    @Test
    @DisplayName("undo after a draw reopens the game")
    void undoADraw() {
        Game game = new Game(ana, bo);
        play(game, 0, 0, 0, 1, 0, 2, 1, 1, 1, 0, 1, 2, 2, 1, 2, 0, 2, 2);

        game.undo();

        assertEquals(GameStatus.IN_PROGRESS, game.status());
        assertEquals(ana, game.currentPlayer());
    }

    @Test
    @DisplayName("undo takes the mark out of its lines, so the same row can be won again")
    void undoResetsTheCounters() {
        Game game = new Game(ana, bo);
        play(game, 0, 0, 1, 0, 0, 1, 1, 1, 0, 2);
        game.undo();

        GameStatus status = play(game, 2, 2, 2, 1, 0, 2);

        assertEquals(GameStatus.X_WON, status);
    }

    @Test
    @DisplayName("playTurn refuses a strategy's taken cell and changes nothing")
    void strategyChoosesATakenCell() {
        Game game = new Game(ana, bo);
        game.play(1, 1);

        assertThrows(InvalidMoveException.class, () -> game.playTurn((board, mark) -> new Position(1, 1)));
        assertEquals(bo, game.currentPlayer());
    }

    @Test
    @DisplayName("playTurn is refused once the game is over")
    void noTurnAfterTheEnd() {
        Game game = new Game(ana, bo);
        play(game, 0, 0, 1, 0, 0, 1, 1, 1, 0, 2);

        assertThrows(InvalidMoveException.class, () -> game.playTurn(bot));
    }

    @Test
    @DisplayName("the bot prefers its own win to blocking the opponent")
    void winBeforeBlock() {
        Game game = new Game(ana, bo);
        play(game, 0, 0, 1, 0, 0, 1, 1, 1, 2, 2);

        assertEquals(new Position(1, 2), bot.chooseMove(game.board(), Mark.O));
    }

    @Test
    @DisplayName("with no win, no block and the center taken, the bot takes the first free cell, row by row")
    void firstFreeCell() {
        Game game = new Game(ana, bo);
        game.play(1, 1);

        assertEquals(new Position(0, 0), bot.chooseMove(game.board(), Mark.O));
    }

    @Test
    @DisplayName("on a 4x4 board, which has no single center, the bot starts in the top left corner")
    void evenBoard() {
        Game game = new Game(4, ana, bo);

        assertEquals(new Position(0, 0), bot.chooseMove(game.board(), Mark.X));
    }

    @Test
    @DisplayName("the board a strategy sees shows the game's marks")
    void boardViewShowsMarks() {
        Game game = new Game(ana, bo);
        game.play(2, 0);

        assertEquals(Optional.of(Mark.X), game.board().markAt(new Position(2, 0)));
        assertEquals(false, game.board().isFree(new Position(2, 0)));
    }

    private static GameStatus play(Game game, int... cells) {
        GameStatus status = game.status();
        for (int i = 0; i < cells.length; i += 2) {
            status = game.play(cells[i], cells[i + 1]);
        }
        return status;
    }
}
