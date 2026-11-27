package dailygrind.floor;

/** A cell on the café's floor-plan grid, such as the window table at (2, 0). */
public final class Point {
    private final int x;
    private final int y;

    public Point(int x, int y) {
        this.x = x;
        this.y = y;
    }

    public int x() {
        return x;
    }

    public int y() {
        return y;
    }

    public boolean equals(Point other) {
        return other != null && x == other.x && y == other.y;
    }

    @Override
    public String toString() {
        throw new UnsupportedOperationException("Return text such as Point(2, 0)");
    }
}
