package tictactoe;

import tictactoe.exception.InvalidMoveException;
import tictactoe.model.GameStatus;
import tictactoe.model.Mark;
import tictactoe.model.Player;
import tictactoe.service.Game;

/** Runs parts 1 and 2: a 3x3 game won on the diagonal, then a 4x4 game that only four in a row can win. */
public final class Main {

    public static void main(String[] args) {
        Player ana = new Player("Ana", Mark.X);
        Player bo = new Player("Bo", Mark.O);

        System.out.println("Ana (X) and Bo (O) on a 3x3 board");
        Game small = new Game(ana, bo);
        playAll(small, 1, 1, 0, 1, 0, 1, 0, 0, 2, 1, 2, 2);
        finish(small);

        System.out.println("A 4x4 board, where three in a row is not enough");
        Game big = new Game(4, ana, bo);
        playAll(big, 0, 0, 1, 0, 0, 1, 1, 1, 0, 2, 1, 2, 0, 3);
        finish(big);
    }

    private static void playAll(Game game, int... cells) {
        for (int i = 0; i < cells.length; i += 2) {
            play(game, cells[i], cells[i + 1]);
        }
    }

    private static void play(Game game, int row, int column) {
        String who = game.currentPlayer().name();
        try {
            GameStatus status = game.play(row, column);
            System.out.println(who + " plays " + row + "," + column + ": " + status);
        } catch (InvalidMoveException refused) {
            System.out.println(who + " tries " + row + "," + column + ": " + refused.getMessage());
        }
    }

    private static void finish(Game game) {
        for (int row = 0; row < game.size(); row++) {
            StringBuilder line = new StringBuilder();
            for (int column = 0; column < game.size(); column++) {
                line.append(column == 0 ? "" : " ").append(game.markAt(row, column).map(Mark::name).orElse("."));
            }
            System.out.println(line);
        }
        System.out.println("Winner: " + game.winner().map(Player::name).orElse("nobody"));
    }
}
