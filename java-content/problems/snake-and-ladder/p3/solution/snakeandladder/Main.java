package snakeandladder;

import java.util.List;
import java.util.Random;
import snakeandladder.cell.BoostCell;
import snakeandladder.cell.TrapCell;
import snakeandladder.dice.RandomDie;
import snakeandladder.dice.SumOfDice;
import snakeandladder.model.Board;
import snakeandladder.model.Move;
import snakeandladder.service.Game;

/** Runs parts 2 and 3: three players and two seeded dice on a 40-cell board with snakes, ladders, a boost and a trap. */
public final class Main {
    private static final long SEED = 44;
    private static final int SIDES = 6;

    public static void main(String[] args) {
        Board board = Board.builder(40)
                .ladder(3, 11)
                .ladder(8, 19)
                .snake(17, 4)
                .snake(37, 13)
                .place(14, new BoostCell(4))
                .place(26, new TrapCell())
                .build();
        Random random = new Random(SEED);
        SumOfDice twoDice = new SumOfDice(List.of(new RandomDie(random, SIDES), new RandomDie(random, SIDES)));
        Game game = new Game(board, twoDice, List.of("Ana", "Bo", "Cy"));
        System.out.println("Ana, Bo and Cy on a 40-cell board with a boost on 14 and a trap on 26, seed " + SEED);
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
