package dailygrind.chess;

import java.util.Collections;
import java.util.IdentityHashMap;
import java.util.Set;

/** Sets up a new game and counts how many PieceType objects its 32 pieces really use. */
public class Main {
    public static void main(String[] args) {
        Board board = Board.standard();
        System.out.println(board.render());

        Set<PieceType> distinct = Collections.newSetFromMap(new IdentityHashMap<>());
        for (Piece piece : board.pieces()) {
            distinct.add(piece.type());
        }
        System.out.println(board.pieces().size() + " pieces use " + distinct.size() + " PieceType objects");
        System.out.println(board.at("b1").map(Piece::describe).orElse("b1 is empty"));
    }
}
