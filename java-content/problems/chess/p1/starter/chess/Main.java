package chess;

import chess.exception.IllegalMoveException;
import chess.model.Board;
import chess.model.Color;
import chess.service.Game;
import java.util.Set;
import java.util.TreeSet;

/** Runs part 1: opening moves, a capture, two refused moves and a pawn that becomes a queen. */
public final class Main {
    public static void main(String[] args) {
        Game game = new Game();
        System.out.println("The knight on b1 can go to " + sorted(game.legalMoves("b1")));
        System.out.println("The pawn on e2 can go to " + sorted(game.legalMoves("e2")));
        play(game, "e2", "e4");
        play(game, "d7", "d5");
        play(game, "e4", "d5");
        play(game, "d8", "d5");
        play(game, "a1", "a3");
        play(game, "e7", "e5");
        game.boardRows().forEach(row -> System.out.println("  " + row));
        System.out.println("Turn: " + game.currentTurn());

        Game endgame = new Game(Board.parse(
                "....k...", "P.......", "........", "........", "........", "........", "........", "....K..."),
                Color.WHITE);
        play(endgame, "a7", "a8");
        System.out.println("a8 now holds a " + endgame.pieceAt("a8").orElseThrow());
    }

    private static void play(Game game, String from, String to) {
        String mover = game.pieceAt(from).map(Object::toString).orElse("nothing");
        String capture = game.pieceAt(to).map(piece -> ", taking the " + piece).orElse("");
        try {
            game.move(from, to);
            System.out.println(mover + " " + from + "-" + to + capture);
        } catch (IllegalMoveException refused) {
            System.out.println("Refused: " + refused.getMessage());
        }
    }

    private static Set<String> sorted(Set<String> squares) {
        return new TreeSet<>(squares);
    }
}
