package snakeandladder;

import java.util.List;
import java.util.Map;
import java.util.Random;
import snakeandladder.dice.RandomDie;
import snakeandladder.model.Board;
import snakeandladder.model.Move;
import snakeandladder.service.Game;

/** Runs part 1: Ana and Bo play the classic board with a seeded die. The demo prints each snake and ladder, then the winner. */
public final class Main {
    private static final long SEED = 42;
    private static final int SIDES = 6;

    public static void main(String[] args) {
        Map<Integer, Integer> snakes = Map.of(16, 6, 47, 26, 49, 11, 56, 53, 62, 19, 64, 60, 87, 24, 93, 73, 95, 75, 98, 78);
        Map<Integer, Integer> ladders = Map.of(1, 38, 4, 14, 9, 31, 21, 42, 28, 84, 36, 44, 51, 67, 71, 91, 80, 100);
        Game game = new Game(new Board(snakes, ladders), new RandomDie(new Random(SEED), SIDES), List.of("Ana", "Bo"));
        System.out.println("Ana and Bo on the classic board, seed " + SEED);
        int turns = 0;
        while (!game.isOver()) {
            Move move = game.playTurn();
            turns++;
            if (move.jumped()) {
                String jump = move.to() > move.landedOn() ? "ladder up to " : "snake down to ";
                System.out.println("Turn " + turns + ": " + move.player() + " rolls " + move.roll() + ", lands on "
                        + move.landedOn() + ", " + jump + move.to());
            }
        }
        System.out.println(game.winner().orElseThrow() + " reaches 100 on turn " + turns);
    }
}
