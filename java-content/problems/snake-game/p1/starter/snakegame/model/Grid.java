package snakegame.model;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** The playing field: width columns by height rows, with at least two cells. */
public record Grid(int width, int height) {
    public Grid {
        if (width < 1 || height < 1 || width * height < 2) {
            throw new IllegalArgumentException("A grid needs at least two cells, got " + width + "x" + height);
        }
    }

    public boolean contains(Position cell) {
        Objects.requireNonNull(cell, "cell");
        return cell.x() >= 0 && cell.x() < width && cell.y() >= 0 && cell.y() < height;
    }

    /** The same cell brought back onto the grid from the opposite edge, as if the edges were joined. */
    public Position wrap(Position cell) {
        Objects.requireNonNull(cell, "cell");
        return new Position(Math.floorMod(cell.x(), width), Math.floorMod(cell.y(), height));
    }

    /** Every cell, row by row from the top left. */
    public List<Position> cells() {
        List<Position> cells = new ArrayList<>(width * height);
        for (int y = 0; y < height; y++) {
            for (int x = 0; x < width; x++) {
                cells.add(new Position(x, y));
            }
        }
        return cells;
    }
}
