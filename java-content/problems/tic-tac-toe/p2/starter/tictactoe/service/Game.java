package tictactoe.service;

import java.util.Objects;
import java.util.Optional;
import tictactoe.exception.InvalidMoveException;
import tictactoe.model.Board;
import tictactoe.model.GameStatus;
import tictactoe.model.Mark;
import tictactoe.model.Player;

/** A game of tic-tac-toe: two players take turns on a 3x3 board until one fills a line or the board is full. */
public final class Game {
    private final Board board = new Board();
    private final Player first;
    private final Player second;
    private Player current;
    private GameStatus status = GameStatus.IN_PROGRESS;

    public Game(Player first, Player second) {
        this.first = Objects.requireNonNull(first, "first");
        this.second = Objects.requireNonNull(second, "second");
        if (first.mark() == second.mark()) {
            throw new IllegalArgumentException("The players need different marks, but both play " + first.mark());
        }
        this.current = first;
    }

    /** Part 2: a game on a size-by-size board, where a win needs a full row, column or diagonal. */
    public Game(int size, Player first, Player second) {
        throw new UnsupportedOperationException(
                "Part 2: build a size-by-size board, and keep the 3x3 constructor working");
    }

    /** Places the current player's mark and returns where the game stands afterwards. */
    public GameStatus play(int row, int column) {
        if (status.isOver()) {
            throw new InvalidMoveException("The game is over: " + status);
        }
        Mark mark = current.mark();
        board.place(row, column, mark);
        status = statusAfterMoveBy(mark);
        current = current == first ? second : first;
        return status;
    }

    /** The player whose turn it is. */
    public Player currentPlayer() {
        return current;
    }

    /** Where the game stands right now. */
    public GameStatus status() {
        return status;
    }

    /** The player whose mark filled a line, if anyone has won. */
    public Optional<Player> winner() {
        if (status == GameStatus.wonBy(first.mark())) {
            return Optional.of(first);
        }
        if (status == GameStatus.wonBy(second.mark())) {
            return Optional.of(second);
        }
        return Optional.empty();
    }

    /** The mark in a cell, or empty for a free cell. */
    public Optional<Mark> markAt(int row, int column) {
        return board.markAt(row, column);
    }

    /** Part 2: how many rows, and columns, the board has. */
    public int size() {
        throw new UnsupportedOperationException("Part 2: report the board's size");
    }

    private GameStatus statusAfterMoveBy(Mark mark) {
        if (board.hasLine(mark)) {
            return GameStatus.wonBy(mark);
        }
        return board.isFull() ? GameStatus.DRAW : GameStatus.IN_PROGRESS;
    }
}
