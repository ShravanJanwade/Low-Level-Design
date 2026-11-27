package snakeandladder.service;

import java.util.List;
import java.util.Optional;
import snakeandladder.dice.Dice;
import snakeandladder.model.Board;
import snakeandladder.model.Move;

/** One game of snakes and ladders: players take turns rolling, moving and following snakes and ladders until one reaches the last cell. */
public final class Game {

    public Game(Board board, Dice dice, List<String> players) {
        throw new UnsupportedOperationException("Part 1: put the players in turn order, all starting at 0");
    }

    /** The next player rolls, moves, and follows any snake or ladder; then the turn passes on. */
    public Move playTurn() {
        throw new UnsupportedOperationException("Part 1: play one turn for the player at the front of the queue");
    }

    /** The player whose turn is next. */
    public String currentPlayer() {
        throw new UnsupportedOperationException("Part 1: say whose turn it is");
    }

    /** The cell the player's token is on; 0 means not on the board yet. */
    public int positionOf(String player) {
        throw new UnsupportedOperationException("Part 1: report where the player is");
    }

    /** The player who reached the last cell, once someone has. */
    public Optional<String> winner() {
        throw new UnsupportedOperationException("Part 1: name the winner, if there is one");
    }

    /** True once a player has won. */
    public boolean isOver() {
        throw new UnsupportedOperationException("Part 1: say whether the game has ended");
    }
}
