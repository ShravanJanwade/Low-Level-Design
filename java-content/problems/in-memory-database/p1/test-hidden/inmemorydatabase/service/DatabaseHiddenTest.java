package inmemorydatabase.service;

import static inmemorydatabase.model.ColumnType.INT;
import static inmemorydatabase.model.ColumnType.TEXT;
import static inmemorydatabase.query.Filters.eq;
import static inmemorydatabase.query.Filters.gt;
import static inmemorydatabase.query.Filters.lt;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import inmemorydatabase.exception.ColumnNotFoundException;
import inmemorydatabase.exception.InvalidRowException;
import inmemorydatabase.exception.TableNotFoundException;
import inmemorydatabase.model.Column;
import inmemorydatabase.query.Filter;
import inmemorydatabase.query.Query;
import inmemorydatabase.query.QueryResult;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Database, part 1, hidden cases")
class DatabaseHiddenTest {
    private static final List<Column> USER_COLUMNS = List.of(
            new Column("id", INT), new Column("name", TEXT), new Column("age", INT), new Column("city", TEXT));

    private final Database db = new Database();

    @BeforeEach
    void createUsers() {
        db.createTable("users", USER_COLUMNS);
        insert(1, "Ana", 31, "Pune");
        insert(2, "Ben", 25, "Delhi");
        insert(3, "Chen", 42, "Pune");
    }

    @Test
    @DisplayName("an empty table returns no rows and scans nothing")
    void emptyTable() {
        db.createTable("orders", List.of(new Column("id", INT)));

        QueryResult result = db.select(Query.from("orders").build());

        assertEquals(List.of(), result.rows());
        assertEquals(0, result.rowsScanned());
    }

    @Test
    @DisplayName("a full scan reports every row of the table as scanned")
    void fullScanCountsEveryRow() {
        QueryResult result = db.select(where(eq("name", "Ben")));

        assertEquals(1, result.rows().size());
        assertEquals(3, result.rowsScanned());
    }

    @Test
    @DisplayName("a row missing a column throws InvalidRowException and stores nothing")
    void missingValue() {
        assertThrows(InvalidRowException.class,
                () -> db.insert("users", Map.of("id", 4, "name", "Dina", "age", 35)));
        assertEquals(3, db.select(Query.from("users").build()).rows().size());
    }

    @Test
    @DisplayName("a row naming a column the table lacks throws ColumnNotFoundException")
    void extraColumn() {
        assertThrows(ColumnNotFoundException.class, () -> db.insert("users",
                Map.of("id", 4, "name", "Dina", "age", 35, "city", "Mumbai", "email", "dina@example.com")));
        assertEquals(3, db.select(Query.from("users").build()).rows().size());
    }

    @Test
    @DisplayName("inserting into a table that does not exist throws TableNotFoundException")
    void insertIntoMissingTable() {
        assertThrows(TableNotFoundException.class, () -> db.insert("orders", Map.of("id", 1)));
    }

    @Test
    @DisplayName("creating a table that already exists throws IllegalArgumentException")
    void duplicateTable() {
        assertThrows(IllegalArgumentException.class, () -> db.createTable("users", USER_COLUMNS));
        assertEquals(3, db.select(Query.from("users").build()).rows().size());
    }

    @Test
    @DisplayName("a table needs at least one column")
    void noColumns() {
        assertThrows(IllegalArgumentException.class, () -> db.createTable("empty", List.of()));
    }

    @Test
    @DisplayName("a table cannot list the same column twice")
    void duplicateColumn() {
        assertThrows(IllegalArgumentException.class,
                () -> db.createTable("pets", List.of(new Column("name", TEXT), new Column("name", TEXT))));
    }

    @Test
    @DisplayName("a filter on a column the table lacks throws ColumnNotFoundException")
    void filterOnMissingColumn() {
        assertThrows(ColumnNotFoundException.class, () -> db.select(where(eq("email", "ana@example.com"))));
    }

    @Test
    @DisplayName("gt and lt compare a text column alphabetically")
    void textComparisons() {
        assertEquals(List.of("Ben", "Chen"), names(where(gt("name", "Ana"))));
        assertEquals(List.of("Ana", "Ben"), names(where(lt("name", "Chen"))));
    }

    @Test
    @DisplayName("comparing a number column with text throws IllegalArgumentException")
    void mixedTypes() {
        assertThrows(IllegalArgumentException.class, () -> db.select(where(gt("age", "thirty"))));
    }

    @Test
    @DisplayName("not keeps exactly the rows the filter rejects")
    void notInverts() {
        assertEquals(List.of("Ben"), names(where(eq("city", "Pune").not())));
    }

    @Test
    @DisplayName("a stored row lists its values in the table's column order")
    void columnOrder() {
        List<String> columns =
                List.copyOf(db.select(where(eq("name", "Chen"))).rows().get(0).values().keySet());

        assertEquals(List.of("id", "name", "age", "city"), columns);
    }

    @Test
    @DisplayName("changing a builder after build() leaves the built query unchanged")
    void builtQueryIsImmutable() {
        Query.Builder builder = Query.from("users").where(eq("city", "Pune"));
        Query pune = builder.build();

        builder.where(gt("age", 40));

        assertEquals(List.of("Ana", "Chen"), names(pune));
        assertEquals(List.of("Chen"), names(builder.build()));
    }

    @Test
    @DisplayName("each table keeps its own rows")
    void tablesAreSeparate() {
        db.createTable("cities", List.of(new Column("name", TEXT)));
        db.insert("cities", Map.of("name", "Pune"));

        assertEquals(1, db.select(Query.from("cities").build()).rows().size());
        assertEquals(3, db.select(Query.from("users").build()).rows().size());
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
