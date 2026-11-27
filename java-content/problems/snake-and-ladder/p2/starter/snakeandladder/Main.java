package snakeandladder;

import java.util.List;
import java.util.Random;
import snakeandladder.dice.RandomDie;
import snakeandladder.dice.SumOfDice;
import snakeandladder.model.Board;
import snakeandladder.model.Move;
import snakeandladder.service.Game;

/** Runs part 2: three players on a 30-cell board built step by step, rolling two seeded dice. */
public final class Main {
    private static final long SEED = 7;
    private static final int SIDES = 6;

    public static void main(String[] args) {
        Board board = Board.builder(30)
                .ladder(3, 11)
                .ladder(8, 19)
                .snake(17, 4)
                .snake(27, 13)
                .build();
        Random random = new Random(SEED);
        SumOfDice twoDice = new SumOfDice(List.of(new RandomDie(random, SIDES), new RandomDie(random, SIDES)));
        Game game = new Game(board, twoDice, List.of("Ana", "Bo", "Cy"));
        System.out.println("Ana, Bo and Cy on a 30-cell board with two dice, seed " + SEED);
        play(game);
    }

    static void play(Game game) {
        int turns = 0;
        while (!game.isOver()) {
            Move move = game.playTurn();
            turns++;
            if (move.jumped()) {
                String jump = move.to() > move.landedOn() ? "up to " : "down to ";
                System.out.println("Turn " + turns + ": " + move.player() + " rolls " + move.roll() + ", lands on "
                        + move.landedOn() + ", " + jump + move.to());
            }
        }
        System.out.println(game.winner().orElseThrow() + " wins on turn " + turns);
    }
}
