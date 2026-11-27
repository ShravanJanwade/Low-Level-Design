package chess.service;

import static org.junit.jupiter.api.Assertions.assertEquals;

import chess.model.Board;
import chess.model.Color;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Game, part 3: move notation, hidden cases")
class NotationHiddenTest {

    @Test
    @DisplayName("fool's mate is written with # for checkmate")
    void foolsMate() {
        Game game = new Game();
        play(game, "f2-f3", "e7-e5", "g2-g4", "d8-h4");

        assertEquals(List.of("f3", "e5", "g4", "Qh4#"), game.history());
    }

    @Test
    @DisplayName("a check written with + shows in the middle of a game too")
    void checkInTheOpening() {
        Game game = new Game();
        play(game, "e2-e4", "f7-f5", "d1-h5", "g7-g6");

        assertEquals(List.of("e4", "f5", "Qh5+", "g6"), game.history());
    }

    @Test
    @DisplayName("a king move is written with K")
    void kingMove() {
        Game game = new Game();
        play(game, "e2-e4", "e7-e5", "e1-e2");

        assertEquals(List.of("e4", "e5", "Ke2"), game.history());
    }

    @Test
    @DisplayName("when two knights can reach the same square, the moving knight's file is added")
    void knightsShareATarget() {
        Game game = game(
                "....k...",
                "........",
                "........",
                "........",
                "........",
                "........",
                "........",
                ".N..KN..");

        game.move("b1", "d2");

        assertEquals(List.of("Nbd2"), game.history());
    }

    @Test
    @DisplayName("when two rooks on one file can reach the same square, the moving rook's rank is added")
    void rooksShareAFile() {
        Game game = game(
                ".......k",
                "........",
                "........",
                "R.......",
                "........",
                "........",
                "........",
                "R......K");

        game.move("a1", "a3");

        assertEquals(List.of("R1a3"), game.history());
    }

    @Test
    @DisplayName("when file and rank are both shared, the whole starting square is added")
    void queensNeedTheWholeSquare() {
        Game game = game(
                "..k.....",
                "........",
                "........",
                "........",
                "....Q..Q",
                "........",
                "K.......",
                ".......Q");

        game.move("h4", "e1");

        assertEquals(List.of("Qh4e1"), game.history());
    }

    @Test
    @DisplayName("a pawn that captures and promotes is written like dxe8=Q+")
    void capturePromotion() {
        Game game = game(
                "....r..k",
                "...P....",
                "........",
                "........",
                "........",
                "........",
                "........",
                "K.......");

        game.move("d7", "e8");

        assertEquals(List.of("dxe8=Q+"), game.history());
    }

    private static Game game(String... rows) {
        return new Game(Board.parse(rows), Color.WHITE);
    }

    /** Plays moves written as "e2-e4", one after another. */
    private static void play(Game game, String... moves) {
        for (String move : moves) {
            game.move(move.substring(0, 2), move.substring(3));
        }
    }
}
