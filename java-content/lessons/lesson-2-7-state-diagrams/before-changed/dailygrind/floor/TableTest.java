package dailygrind.floor;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Tables")
class TableTest {
    private final Host host = new Host();

    @Test
    @DisplayName("a table that needs cleaning cannot be seated")
    void dirtyTableCannotBeSeated() {
        Table table = new Table(7);
        host.seat(table);
        host.clear(table);
        assertThrows(IllegalStateException.class, () -> host.seat(table));
    }

    @Test
    @DisplayName("the floor screen lists only free tables")
    void screenListsFreeTables() {
        Table busy = new Table(1);
        Table free = new Table(2);
        host.seat(busy);
        assertEquals(List.of(2), new FloorScreen().freeTables(List.of(busy, free)));
    }

    @Test
    @DisplayName("a reserved table is not listed as free")
    void reservedTableIsNotFree() {
        Table held = new Table(3);
        host.reserve(held);
        assertEquals(List.of(), new FloorScreen().freeTables(List.of(held)));
    }

    @Test
    @DisplayName("the booked party can sit at a reserved table")
    void bookedPartySits() {
        Table held = new Table(3);
        host.reserve(held);
        host.seat(held);
        assertTrue(held.isOccupied());
    }
}
