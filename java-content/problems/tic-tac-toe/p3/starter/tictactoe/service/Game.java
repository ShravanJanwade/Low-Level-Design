package tictactoe.service;

import java.util.Objects;
import java.util.Optional;
import tictactoe.exception.InvalidMoveException;
import tictactoe.model.Board;
import tictactoe.model.BoardView;
import tictactoe.model.GameStatus;
import tictactoe.model.Mark;
import tictactoe.model.Player;
import tictactoe.strategy.MoveStrategy;

/** A game of tic-tac-toe: two players take turns on an N-by-N board until one fills a line or the board is full. */
public final class Game {
    private static final int CLASSIC_SIZE = 3;

    private final Board board;
    private final Player first;
    private final Player second;
    private Player current;
    private GameStatus status = GameStatus.IN_PROGRESS;

    /** A classic 3x3 game. */
    public Game(Player first, Player second) {
        this(CLASSIC_SIZE, first, second);
    }

    /** A game on a size-by-size board, where a win needs a full row, column or diagonal. */
    public Game(int size, Player first, Player second) {
        this.first = Objects.requireNonNull(first, "first");
        this.second = Objects.requireNonNull(second, "second");
        if (first.mark() == second.mark()) {
            throw new IllegalArgumentException("The players need different marks, but both play " + first.mark());
        }
        this.board = new Board(size);
        this.current = first;
    }

    /** Places the current player's mark and returns where the game stands afterwards. */
    public GameStatus play(int row, int column) {
        if (status.isOver()) {
            throw new InvalidMoveException("The game is over: " + status);
        }
        Mark mark = current.mark();
        boolean completedLine = board.place(row, column, mark);
        status = completedLine ? GameStatus.wonBy(mark) : board.isFull() ? GameStatus.DRAW : GameStatus.IN_PROGRESS;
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

    /** How many rows, and columns, the board has. */
    public int size() {
        return board.size();
    }

    /** Part 3: takes back the last move, whoever made it, and gives that player the turn again. */
    public void undo() {
        throw new UnsupportedOperationException(
                "Part 3: take back the last move: clear its cell, reopen the game and give the turn back");
    }

    /** Part 3: asks the strategy for the current player's move and plays it. */
    public GameStatus playTurn(MoveStrategy strategy) {
        throw new UnsupportedOperationException("Part 3: let the strategy choose a cell for the current player, then play it");
    }

    /** Part 3: a read-only view of the board, for strategies. */
    public BoardView board() {
        throw new UnsupportedOperationException("Part 3: hand out the board as a BoardView");
    }
}
