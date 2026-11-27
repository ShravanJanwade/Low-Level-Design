package snakeandladder;

import java.util.List;
import java.util.Random;
import snakeandladder.dice.RandomDie;
import snakeandladder.dice.SumOfDice;
import snakeandladder.model.Board;
import snakeandladder.model.BoardReader;
import snakeandladder.model.Move;
import snakeandladder.service.Game;

/** Runs the game on a board read from text lines: the same 40-cell layout as before, now kept as data. */
public final class Main {
    private static final long SEED = 44;
    private static final int SIDES = 6;
    private static final List<String> LAYOUT =
            List.of("ladder 3 11", "ladder 8 19", "snake 17 4", "snake 37 13", "boost 14 4", "trap 26");

    public static void main(String[] args) {
        Board board = BoardReader.standard().read(40, LAYOUT);
        Random random = new Random(SEED);
        SumOfDice twoDice = new SumOfDice(List.of(new RandomDie(random, SIDES), new RandomDie(random, SIDES)));
        Game game = new Game(board, twoDice, List.of("Ana", "Bo", "Cy"));
        System.out.println("A board read from " + LAYOUT.size() + " lines, seed " + SEED);
        int turns = 0;
        while (!game.isOver()) {
            Move move = game.playTurn();
            turns++;
            if (move.jumped()) {
                String jump = move.to() > move.landedOn() ? "forward to " : "back to ";
                System.out.println("Turn " + turns + ": " + move.player() + " rolls " + move.roll() + ", lands on "
                        + move.landedOn() + ", " + jump + move.to());
            }
        }
        System.out.println(game.winner().orElseThrow() + " wins on turn " + turns);
    }
}
