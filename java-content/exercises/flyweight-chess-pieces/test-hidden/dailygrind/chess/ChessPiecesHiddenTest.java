package dailygrind.chess;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotSame;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Chess pieces sharing their piece data, hidden cases")
class ChessPiecesHiddenTest {
    @Test
    @DisplayName("white and black pieces of one kind get different types")
    void colorsDiffer() {
        PieceTypes types = new PieceTypes();
        assertNotSame(types.of(Kind.PAWN, Color.WHITE), types.of(Kind.PAWN, Color.BLACK));
    }

    @Test
    @DisplayName("the factory counts each kind and color once")
    void countsEachTypeOnce() {
        PieceTypes types = new PieceTypes();
        types.of(Kind.PAWN, Color.WHITE);
        types.of(Kind.PAWN, Color.WHITE);
        types.of(Kind.PAWN, Color.BLACK);
        assertEquals(2, types.size());
    }

    @Test
    @DisplayName("a new factory has created nothing yet")
    void startsEmpty() {
        assertEquals(0, new PieceTypes().size());
    }

    @Test
    @DisplayName("the board still shows the starting position")
    void rendersTheStart() {
        assertEquals(
                "rnbqkbnr\npppppppp\n........\n........\n........\n........\nPPPPPPPP\nRNBQKBNR",
                Board.standard().render());
    }

    @Test
    @DisplayName("moving a piece updates the board and the piece's description")
    void moveUpdatesTheBoard() {
        Board board = Board.standard();
        board.move("e2", "e4");
        assertTrue(board.at("e2").isEmpty());
        assertEquals("white pawn on e4", board.at("e4").orElseThrow().describe());
    }

    @Test
    @DisplayName("a moved pawn still shares its type with the pawns that stayed")
    void movedPawnStillShares() {
        Board board = Board.standard();
        board.move("e2", "e4");
        assertSame(board.at("e4").orElseThrow().type(), board.at("d2").orElseThrow().type());
    }
}
