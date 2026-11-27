package movieticketbooking.model;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.Set;

/** An auditorium's fixed layout of seats, listed row by row. */
public record Screen(String name, List<Seat> seats) {
    private static final int MAX_ROWS = 26;

    public Screen {
        Objects.requireNonNull(name, "name");
        seats = List.copyOf(Objects.requireNonNull(seats, "seats"));
        if (seats.isEmpty()) {
            throw new IllegalArgumentException("A screen needs at least one seat");
        }
        if (Set.copyOf(seats.stream().map(Seat::id).toList()).size() != seats.size()) {
            throw new IllegalArgumentException("Two seats in " + name + " share an id");
        }
    }

    /** Rows A, B, C and so on, each numbered from 1; the last premiumRows rows are premium. */
    public static Screen of(String name, int rows, int seatsPerRow, int premiumRows) {
        if (rows < 1 || rows > MAX_ROWS || seatsPerRow < 1 || premiumRows < 0 || premiumRows > rows) {
            throw new IllegalArgumentException("Cannot lay out " + rows + " rows of " + seatsPerRow
                    + " seats with " + premiumRows + " premium rows");
        }
        List<Seat> seats = new ArrayList<>();
        for (int row = 0; row < rows; row++) {
            char letter = (char) ('A' + row);
            SeatType type = row >= rows - premiumRows ? SeatType.PREMIUM : SeatType.REGULAR;
            for (int number = 1; number <= seatsPerRow; number++) {
                seats.add(new Seat(letter + String.valueOf(number), type));
            }
        }
        return new Screen(name, seats);
    }
}
