package tictactoe.service;

import java.util.Optional;
import tictactoe.model.GameStatus;
import tictactoe.model.Mark;
import tictactoe.model.Player;

/** A game of tic-tac-toe: two players take turns on a 3x3 board until one fills a line or the board is full. */
public final class Game {

    public Game(Player first, Player second) {
        throw new UnsupportedOperationException("Part 1: remember both players; the first one moves first");
    }

    /** Places the current player's mark and returns where the game stands afterwards. */
    public GameStatus play(int row, int column) {
        throw new UnsupportedOperationException(
                "Part 1: place the current player's mark, then report a win, a draw or a game in progress");
    }

    /** The player whose turn it is. */
    public Player currentPlayer() {
        throw new UnsupportedOperationException("Part 1: say whose turn it is");
    }

    /** Where the game stands right now. */
    public GameStatus status() {
        throw new UnsupportedOperationException("Part 1: report the game's status");
    }

    /** The player whose mark filled a line, if anyone has won. */
    public Optional<Player> winner() {
        throw new UnsupportedOperationException("Part 1: name the winner, if there is one");
    }

    /** The mark in a cell, or empty for a free cell. */
    public Optional<Mark> markAt(int row, int column) {
        throw new UnsupportedOperationException("Part 1: report what is in the cell");
    }
}
