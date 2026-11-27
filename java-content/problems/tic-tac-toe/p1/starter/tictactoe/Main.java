package tictactoe;

import tictactoe.exception.InvalidMoveException;
import tictactoe.model.GameStatus;
import tictactoe.model.Mark;
import tictactoe.model.Player;
import tictactoe.service.Game;

/** Runs part 1: Ana and Bo play on a 3x3 board, a taken cell is refused, and Ana wins on the diagonal. */
public final class Main {
    private static final int SIZE = 3;

    public static void main(String[] args) {
        Game game = new Game(new Player("Ana", Mark.X), new Player("Bo", Mark.O));
        System.out.println("Ana (X) and Bo (O) on a 3x3 board");
        play(game, 1, 1);
        play(game, 0, 1);
        play(game, 0, 1);
        play(game, 0, 0);
        play(game, 2, 1);
        play(game, 2, 2);
        print(game);
        System.out.println("Winner: " + game.winner().map(Player::name).orElse("nobody"));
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

    private static void print(Game game) {
        for (int row = 0; row < SIZE; row++) {
            StringBuilder line = new StringBuilder();
            for (int column = 0; column < SIZE; column++) {
                line.append(column == 0 ? "" : " ").append(game.markAt(row, column).map(Mark::name).orElse("."));
            }
            System.out.println(line);
        }
    }
}
