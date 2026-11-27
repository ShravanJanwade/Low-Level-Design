package chess;

import chess.exception.IllegalMoveException;
import chess.model.Board;
import chess.model.Color;
import chess.service.Game;
import chess.strategy.GreedyChooser;
import chess.strategy.Move;
import chess.strategy.MoveChooser;
import java.util.List;
import java.util.Set;
import java.util.TreeSet;

/** Runs every part: legal moves, check and mate, notation and undo, then a computer player's reply. */
public final class Main {
    public static void main(String[] args) {
        Game game = new Game();
        System.out.println("The knight on b1 can go to " + sorted(game.legalMoves("b1")));
        tryMove(game, "a1", "a3");

        play(game, "e2-e4", "e7-e5", "f1-c4", "b8-c6", "d1-h5", "g8-f6", "h5-f7");
        System.out.println(movetext(game.history()));
        System.out.println(game.status() + ": " + game.winner().orElseThrow() + " wins");
        tryMove(game, "e8", "f7");
        game.undo();
        System.out.println("Undo Qxf7#: " + game.status() + ", " + game.currentTurn() + " to move");
        game.undo();
        play(game, "g7-g6", "h5-f3");
        System.out.println("Undo Nf6, and black defends: " + movetext(game.history()));

        Game foolsMate = new Game();
        play(foolsMate, "f2-f3", "e7-e5", "g2-g4", "d8-h4");
        System.out.println(movetext(foolsMate.history()) + " " + foolsMate.status() + ": "
                + foolsMate.winner().orElseThrow() + " wins");

        Game pin = position("....r..k", "........", "........", "........", "........", "........", "....B...", "....K...");
        System.out.println("A bishop pinned on e2 can go to " + sorted(pin.legalMoves("e2")));
        Game promotion = position("....k...", "P.......", "........", "........", "........", "........", "........", "....K...");
        play(promotion, "a7-a8");
        System.out.println(movetext(promotion.history()) + " " + promotion.status());
        Game stalemate = position(".......k", "........", "........", "......Q.", "........", "........", "........", "K.......");
        play(stalemate, "g5-g6");
        System.out.println(movetext(stalemate.history()) + " " + stalemate.status());

        Game versus = new Game(Board.parse(
                "....k...", "........", "..n.....", "....P...", "...Q....", "........", "........", "....K..."),
                Color.BLACK);
        MoveChooser computer = new GreedyChooser();
        Move reply = computer.choose(versus);
        versus.move(reply.from(), reply.to());
        System.out.println("The computer, playing black, answers with " + versus.history().get(0));
    }

    /** Plays moves written as "e2-e4", one after another. */
    private static void play(Game game, String... moves) {
        for (String move : moves) {
            game.move(move.substring(0, 2), move.substring(3));
        }
    }

    private static void tryMove(Game game, String from, String to) {
        try {
            game.move(from, to);
        } catch (IllegalMoveException refused) {
            System.out.println("Refused: " + refused.getMessage());
        }
    }

    /** The moves numbered in pairs, as in a score sheet: 1. e4 e5 2. Nf3 */
    private static String movetext(List<String> moves) {
        StringBuilder text = new StringBuilder();
        for (int i = 0; i < moves.size(); i++) {
            if (i % 2 == 0) {
                text.append(i / 2 + 1).append(". ");
            }
            text.append(moves.get(i)).append(' ');
        }
        return text.toString().trim();
    }

    private static Game position(String... rows) {
        return new Game(Board.parse(rows), Color.WHITE);
    }

    private static Set<String> sorted(Set<String> squares) {
        return new TreeSet<>(squares);
    }
}
