package snakeandladder.service;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import snakeandladder.dice.Dice;
import snakeandladder.model.Board;
import snakeandladder.model.Move;

/** One game of snakes and ladders: players take turns rolling, moving and following snakes and ladders until one reaches the last cell. */
public final class Game {
    private static final int START = 0;
    private static final int BONUS_ROLL = 6;

    private final Board board;
    private final Dice dice;
    private final Deque<String> turnOrder = new ArrayDeque<>();
    private final Map<String, Integer> positionByPlayer = new HashMap<>();
    private String winner;

    public Game(Board board, Dice dice, List<String> players) {
        this.board = Objects.requireNonNull(board, "board");
        this.dice = Objects.requireNonNull(dice, "dice");
        if (Objects.requireNonNull(players, "players").size() < 2) {
            throw new IllegalArgumentException("A game needs at least two players");
        }
        for (String player : players) {
            if (player == null || player.isBlank()) {
                throw new IllegalArgumentException("Every player needs a name");
            }
            if (positionByPlayer.putIfAbsent(player, START) != null) {
                throw new IllegalArgumentException("Two players are called " + player);
            }
            turnOrder.add(player);
        }
    }

    /** The next player rolls, moves, and follows any snake or ladder; then the turn passes on. */
    public Move playTurn() {
        if (winner != null) {
            throw new IllegalStateException("The game is over: " + winner + " won");
        }
        int roll = dice.roll();
        if (roll < 1) {
            throw new IllegalStateException("A roll must be at least 1, got " + roll);
        }
        String player = turnOrder.poll();
        int from = positionByPlayer.get(player);
        int landedOn = from + roll > board.size() ? from : from + roll;
        int to = landedOn == from ? from : board.destinationFrom(landedOn);
        positionByPlayer.put(player, to);
        if (to == board.size()) {
            winner = player;
        } else if (roll == BONUS_ROLL) {
            turnOrder.addFirst(player); // a six rolls again: the player goes back to the front of the queue
        } else {
            turnOrder.add(player);
        }
        return new Move(player, roll, from, landedOn, to);
    }

    /** The player whose turn is next. */
    public String currentPlayer() {
        return turnOrder.peek();
    }

    /** The cell the player's token is on; 0 means not on the board yet. */
    public int positionOf(String player) {
        Integer position = positionByPlayer.get(player);
        if (position == null) {
            throw new IllegalArgumentException("No player called " + player);
        }
        return position;
    }

    /** The player who reached the last cell, once someone has. */
    public Optional<String> winner() {
        return Optional.ofNullable(winner);
    }

    /** True once a player has won. */
    public boolean isOver() {
        return winner != null;
    }
}
