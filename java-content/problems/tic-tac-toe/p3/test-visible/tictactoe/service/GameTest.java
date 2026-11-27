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

@DisplayName("Game, part 1")
class GameTest {
    private final Player ana = new Player("Ana", Mark.X);
    private final Player bo = new Player("Bo", Mark.O);

    @Test
    @DisplayName("the first player moves first, then the turn passes to the other")
    void turnsAlternate() {
        Game game = new Game(ana, bo);
        assertEquals(ana, game.currentPlayer());

        game.play(0, 0);

        assertEquals(bo, game.currentPlayer());
    }

    @Test
    @DisplayName("a move puts the current player's mark in that cell")
    void moveMarksTheCell() {
        Game game = new Game(ana, bo);

        game.play(1, 2);

        assertEquals(Optional.of(Mark.X), game.markAt(1, 2));
        assertEquals(Optional.empty(), game.markAt(0, 0));
    }

    @Test
    @DisplayName("three X marks across the top row win the game for X")
    void rowWin() {
        Game game = new Game(ana, bo);

        GameStatus status = play(game, 0, 0, 1, 0, 0, 1, 1, 1, 0, 2);

        assertEquals(GameStatus.X_WON, status);
        assertEquals(Optional.of(ana), game.winner());
    }

    @Test
    @DisplayName("three O marks down a column win the game for O")
    void columnWin() {
        Game game = new Game(ana, bo);

        GameStatus status = play(game, 0, 0, 0, 2, 1, 0, 1, 2, 2, 1, 2, 2);

        assertEquals(GameStatus.O_WON, status);
        assertEquals(Optional.of(bo), game.winner());
    }

    @Test
    @DisplayName("three marks on the main diagonal win the game")
    void diagonalWin() {
        Game game = new Game(ana, bo);

        assertEquals(GameStatus.X_WON, play(game, 0, 0, 0, 1, 1, 1, 0, 2, 2, 2));
    }

    @Test
    @DisplayName("a full board with no line of three is a draw")
    void draw() {
        Game game = new Game(ana, bo);

        GameStatus status = play(game, 0, 0, 0, 1, 0, 2, 1, 1, 1, 0, 1, 2, 2, 1, 2, 0, 2, 2);

        assertEquals(GameStatus.DRAW, status);
        assertEquals(Optional.empty(), game.winner());
    }

    @Test
    @DisplayName("a taken cell is refused, and the turn does not change")
    void takenCell() {
        Game game = new Game(ana, bo);
        game.play(1, 1);

        assertThrows(InvalidMoveException.class, () -> game.play(1, 1));

        assertEquals(bo, game.currentPlayer());
        assertEquals(Optional.of(Mark.X), game.markAt(1, 1));
    }

    /** Plays row and column pairs in order and returns the status after the last one. */
    private static GameStatus play(Game game, int... cells) {
        GameStatus status = game.status();
        for (int i = 0; i < cells.length; i += 2) {
            status = game.play(cells[i], cells[i + 1]);
        }
        return status;
    }
}
