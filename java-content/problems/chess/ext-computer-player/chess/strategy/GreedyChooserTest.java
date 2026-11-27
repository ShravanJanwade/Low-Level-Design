package chess.strategy;

import static org.junit.jupiter.api.Assertions.assertEquals;

import chess.model.Board;
import chess.model.Color;
import chess.service.Game;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("GreedyChooser")
class GreedyChooserTest {

    @Test
    @DisplayName("takes the queen rather than the pawn")
    void takesTheMostValuablePiece() {
        Game game = new Game(Board.parse(
                "....k...", "........", "..n.....", "....P...", "...Q....", "........", "........", "....K..."),
                Color.BLACK);

        assertEquals(new Move("c6", "d4"), new GreedyChooser().choose(game));
    }

    @Test
    @DisplayName("with nothing to capture, plays the first legal move from a1 to h8")
    void firstMoveWhenNothingToTake() {
        assertEquals(new Move("a2", "a3"), new GreedyChooser().choose(new Game()));
    }
}
