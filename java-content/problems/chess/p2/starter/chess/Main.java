package chess;

import chess.exception.IllegalMoveException;
import chess.model.Board;
import chess.model.Color;
import chess.service.Game;
import java.util.Set;
import java.util.TreeSet;

/** Runs parts 1 and 2: moves and captures, then check, a pin, checkmate and stalemate. */
public final class Main {
    public static void main(String[] args) {
        Game game = new Game();
        System.out.println("The knight on b1 can go to " + sorted(game.legalMoves("b1")));
        play(game, "e2", "e4");
        play(game, "d7", "d5");
        play(game, "e4", "d5");
        play(game, "a1", "a3");

        System.out.println("Fool's mate:");
        Game foolsMate = new Game();
        play(foolsMate, "f2", "f3");
        play(foolsMate, "e7", "e5");
        play(foolsMate, "g2", "g4");
        play(foolsMate, "d8", "h4");
        System.out.println("Winner: " + foolsMate.winner().orElseThrow());
        play(foolsMate, "a2", "a3");

        Game pin = new Game(Board.parse(
                "....r..k", "........", "........", "........", "........", "........", "....B...", "....K..."),
                Color.WHITE);
        System.out.println("A bishop pinned on e2 can go to " + sorted(pin.legalMoves("e2")));

        Game stalemate = new Game(Board.parse(
                ".......k", "........", "........", "......Q.", "........", "........", "........", "K......."),
                Color.WHITE);
        play(stalemate, "g5", "g6");
    }

    private static void play(Game game, String from, String to) {
        String mover = game.pieceAt(from).map(Object::toString).orElse("nothing");
        String capture = game.pieceAt(to).map(piece -> ", taking the " + piece).orElse("");
        try {
            game.move(from, to);
            System.out.println(mover + " " + from + "-" + to + capture + " (" + game.status() + ")");
        } catch (IllegalMoveException refused) {
            System.out.println("Refused: " + refused.getMessage());
        }
    }

    private static Set<String> sorted(Set<String> squares) {
        return new TreeSet<>(squares);
    }
}
