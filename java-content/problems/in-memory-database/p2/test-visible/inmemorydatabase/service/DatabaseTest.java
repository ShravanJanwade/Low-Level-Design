package inmemorydatabase.service;

import static inmemorydatabase.model.ColumnType.INT;
import static inmemorydatabase.model.ColumnType.TEXT;
import static inmemorydatabase.query.Filters.eq;
import static inmemorydatabase.query.Filters.gt;
import static inmemorydatabase.query.Filters.lt;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import inmemorydatabase.exception.InvalidRowException;
import inmemorydatabase.exception.TableNotFoundException;
import inmemorydatabase.model.Column;
import inmemorydatabase.model.Row;
import inmemorydatabase.query.Filter;
import inmemorydatabase.query.Query;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Database, part 1")
class DatabaseTest {
    private final Database db = new Database();

    @BeforeEach
    void createUsers() {
        db.createTable("users", List.of(
                new Column("id", INT), new Column("name", TEXT), new Column("age", INT), new Column("city", TEXT)));
        insert(1, "Ana", 31, "Pune");
        insert(2, "Ben", 25, "Delhi");
        insert(3, "Chen", 42, "Pune");
        insert(4, "Dina", 35, "Mumbai");
        insert(5, "Eli", 28, "Delhi");
    }

    @Test
    @DisplayName("a select with no where clause returns every row in insertion order")
    void selectAll() {
        assertEquals(List.of("Ana", "Ben", "Chen", "Dina", "Eli"), names(Query.from("users").build()));
    }

    @Test
    @DisplayName("eq keeps only the rows whose column equals the value")
    void eqKeepsEqualRows() {
        assertEquals(List.of("Ana", "Chen"), names(where(eq("city", "Pune"))));
    }

    @Test
    @DisplayName("gt and lt compare a number column by value")
    void gtAndLt() {
        assertEquals(List.of("Chen", "Dina"), names(where(gt("age", 31))));
        assertEquals(List.of("Ben", "Eli"), names(where(lt("age", 30))));
    }

    @Test
    @DisplayName("and, or and not combine filters")
    void combinedFilters() {
        assertEquals(List.of("Dina"), names(where(gt("age", 30).and(eq("city", "Pune").not()))));
        assertEquals(List.of("Ben", "Dina", "Eli"), names(where(lt("age", 30).or(eq("city", "Mumbai")))));
    }

    @Test
    @DisplayName("calling where twice keeps only the rows that match both filters")
    void whereTwice() {
        Query query = Query.from("users").where(eq("city", "Delhi")).where(gt("age", 26)).build();

        assertEquals(List.of("Eli"), names(query));
    }

    @Test
    @DisplayName("a returned row gives each value by its column name")
    void rowValues() {
        Row ana = db.select(where(eq("name", "Ana"))).rows().get(0);

        assertEquals(1, ana.get("id"));
        assertEquals(31, ana.get("age"));
        assertEquals("Pune", ana.get("city"));
    }

    @Test
    @DisplayName("inserting a value of the wrong type throws InvalidRowException")
    void wrongType() {
        assertThrows(InvalidRowException.class,
                () -> db.insert("users", Map.of("id", 6, "name", "Fay", "age", "forty", "city", "Goa")));
    }

    @Test
    @DisplayName("selecting from a table that does not exist throws TableNotFoundException")
    void missingTable() {
        assertThrows(TableNotFoundException.class, () -> db.select(Query.from("orders").build()));
    }

    private void insert(int id, String name, int age, String city) {
        db.insert("users", Map.of("id", id, "name", name, "age", age, "city", city));
    }

    private static Query where(Filter filter) {
        return Query.from("users").where(filter).build();
    }

    private List<Object> names(Query query) {
        return db.select(query).rows().stream().map(row -> row.get("name")).toList();
    }
}
