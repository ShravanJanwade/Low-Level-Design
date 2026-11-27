package dailygrind.chess;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;

import java.util.Collections;
import java.util.IdentityHashMap;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Chess pieces sharing their piece data")
class ChessPiecesTest {
    private final Board board = Board.standard();

    @Test
    @DisplayName("a new game has 32 pieces")
    void thirtyTwoPieces() {
        assertEquals(32, board.pieces().size());
    }

    @Test
    @DisplayName("all eight white pawns share one PieceType")
    void whitePawnsShare() {
        assertSame(piece("a2").type(), piece("h2").type());
    }

    @Test
    @DisplayName("the 32 pieces use only 12 PieceType objects")
    void twelveTypes() {
        Set<PieceType> distinct = Collections.newSetFromMap(new IdentityHashMap<>());
        for (Piece piece : board.pieces()) {
            distinct.add(piece.type());
        }
        assertEquals(12, distinct.size());
    }

    @Test
    @DisplayName("the factory returns the same PieceType for the same kind and color")
    void factoryReturnsTheSameObject() {
        PieceTypes types = new PieceTypes();
        assertSame(types.of(Kind.KNIGHT, Color.WHITE), types.of(Kind.KNIGHT, Color.WHITE));
    }

    @Test
    @DisplayName("a piece describes itself with its own square")
    void describesItself() {
        assertEquals("white knight on b1", piece("b1").describe());
    }

    @Test
    @DisplayName("a moved piece keeps the same PieceType")
    void movingKeepsTheType() {
        Piece knight = piece("g1");
        assertSame(knight.type(), knight.movedTo("f3").type());
    }

    private Piece piece(String square) {
        return board.at(square).orElseThrow(() -> new AssertionError("No piece on " + square));
    }
}
