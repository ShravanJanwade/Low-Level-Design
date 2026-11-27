package inmemorydatabase.service;

import static inmemorydatabase.model.ColumnType.INT;
import static inmemorydatabase.model.ColumnType.TEXT;
import static inmemorydatabase.query.SortOrder.DESC;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import inmemorydatabase.model.Column;
import inmemorydatabase.query.Query;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Query limits")
class LimitTest {
    private final Database db = new Database();

    @BeforeEach
    void createUsers() {
        db.createTable("users", List.of(new Column("name", TEXT), new Column("age", INT)));
        db.insert("users", Map.of("name", "Ana", "age", 31));
        db.insert("users", Map.of("name", "Ben", "age", 25));
        db.insert("users", Map.of("name", "Chen", "age", 42));
    }

    @Test
    @DisplayName("a limit keeps the first rows after sorting")
    void limitAfterSort() {
        Query query = Query.from("users").orderBy("age", DESC).limit(2).build();

        List<Object> names = db.select(query).rows().stream().map(row -> row.get("name")).toList();

        assertEquals(List.of("Chen", "Ana"), names);
    }

    @Test
    @DisplayName("a limit larger than the result keeps every row")
    void largeLimit() {
        assertEquals(3, db.select(Query.from("users").limit(10).build()).rows().size());
    }

    @Test
    @DisplayName("a limit below 1 is rejected")
    void badLimit() {
        assertThrows(IllegalArgumentException.class, () -> Query.from("users").limit(0));
    }
}
