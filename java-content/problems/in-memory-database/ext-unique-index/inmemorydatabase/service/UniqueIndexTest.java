package inmemorydatabase.service;

import static inmemorydatabase.model.ColumnType.INT;
import static inmemorydatabase.model.ColumnType.TEXT;
import static inmemorydatabase.query.Filters.eq;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import inmemorydatabase.exception.DuplicateKeyException;
import inmemorydatabase.model.Column;
import inmemorydatabase.query.Query;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Unique indexes")
class UniqueIndexTest {
    private final Database db = new Database();

    @BeforeEach
    void createUsers() {
        db.createTable("users", List.of(new Column("id", INT), new Column("name", TEXT)));
        db.insert("users", Map.of("id", 1, "name", "Ana"));
        db.createUniqueIndex("users", "id");
    }

    @Test
    @DisplayName("a second row with the same unique value is refused and changes nothing")
    void duplicateIsRefused() {
        assertThrows(DuplicateKeyException.class, () -> db.insert("users", Map.of("id", 1, "name", "Ann")));
        assertEquals(1, db.select(Query.from("users").build()).rows().size());
    }

    @Test
    @DisplayName("a value freed by a delete can be used again")
    void deletedValueIsFree() {
        db.delete("users", eq("id", 1));

        db.insert("users", Map.of("id", 1, "name", "Ann"));

        assertEquals("Ann", db.select(Query.from("users").build()).rows().get(0).get("name"));
    }

    @Test
    @DisplayName("a unique index cannot be built over rows that already repeat a value")
    void existingDuplicates() {
        db.insert("users", Map.of("id", 2, "name", "Ana"));

        assertThrows(DuplicateKeyException.class, () -> db.createUniqueIndex("users", "name"));
    }
}
