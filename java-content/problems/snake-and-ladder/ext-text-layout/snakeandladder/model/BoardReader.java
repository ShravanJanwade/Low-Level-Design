package snakeandladder.model;

import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import snakeandladder.cell.BoostCell;
import snakeandladder.cell.Cell;
import snakeandladder.cell.Ladder;
import snakeandladder.cell.Snake;
import snakeandladder.cell.TrapCell;

/** Builds a board from lines such as "snake 17 4" or "boost 14 4", with one maker per kind of cell. */
public final class BoardReader {
    private final Map<String, CellMaker> makerByKind = new HashMap<>();

    /** Makes one cell from its position and the numbers after it on the line. */
    @FunctionalInterface
    public interface CellMaker {
        Cell make(int position, List<Integer> numbers);
    }

    /** A reader that knows the four kinds of cell in the game today. */
    public static BoardReader standard() {
        return new BoardReader()
                .register("snake", (position, numbers) -> new Snake(below(position, numbers.get(0))))
                .register("ladder", (position, numbers) -> new Ladder(above(position, numbers.get(0))))
                .register("boost", (position, numbers) -> new BoostCell(numbers.get(0)))
                .register("trap", (position, numbers) -> new TrapCell());
    }

    /** Teaches the reader a new kind of cell; the reader itself never changes. */
    public BoardReader register(String kind, CellMaker maker) {
        if (makerByKind.putIfAbsent(Objects.requireNonNull(kind, "kind"), Objects.requireNonNull(maker, "maker")) != null) {
            throw new IllegalArgumentException("A maker for " + kind + " is already registered");
        }
        return this;
    }

    /** A board of the given size with one special cell per line: the kind, the position, then any numbers. */
    public Board read(int size, List<String> lines) {
        Board.Builder builder = Board.builder(size);
        for (String line : lines) {
            String[] words = line.trim().split("\\s+");
            CellMaker maker = makerByKind.get(words[0]);
            if (maker == null || words.length < 2) {
                throw new IllegalArgumentException("Cannot read the line \"" + line + "\"");
            }
            List<Integer> numbers = Arrays.stream(words, 2, words.length).map(Integer::valueOf).toList();
            int position = Integer.parseInt(words[1]);
            builder.place(position, maker.make(position, numbers));
        }
        return builder.build();
    }

    private static int below(int head, int tail) {
        if (tail >= head) {
            throw new IllegalArgumentException("A snake must go down, but " + head + " leads to " + tail);
        }
        return tail;
    }

    private static int above(int bottom, int top) {
        if (top <= bottom) {
            throw new IllegalArgumentException("A ladder must go up, but " + bottom + " leads to " + top);
        }
        return top;
    }
}
