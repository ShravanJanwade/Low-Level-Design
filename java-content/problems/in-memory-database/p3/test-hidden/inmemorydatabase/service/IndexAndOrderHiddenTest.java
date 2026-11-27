package inmemorydatabase.service;

import static inmemorydatabase.model.ColumnType.INT;
import static inmemorydatabase.model.ColumnType.TEXT;
import static inmemorydatabase.query.Filters.eq;
import static inmemorydatabase.query.Filters.lt;
import static inmemorydatabase.query.SortOrder.ASC;
import static inmemorydatabase.query.SortOrder.DESC;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import inmemorydatabase.exception.ColumnNotFoundException;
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

@DisplayName("Database, part 2: indexes and order by, hidden cases")
class IndexAndOrderHiddenTest {
    private final Database db = new Database();

    @BeforeEach
    void createUsers() {
        db.createTable("users", List.of(
                new Column("id", INT), new Column("name", TEXT), new Column("age", INT), new Column("city", TEXT)));
        insert(1, "Ana", 31, "Pune");
        insert(2, "Ben", 25, "Delhi");
        insert(3, "Chen", 42, "Pune");
        insert(4, "Dina", 31, "Mumbai");
        insert(5, "Eli", 31, "Delhi");
    }

    @Test
    @DisplayName("or and not cannot use an index, so they scan every row")
    void orAndNotScanEveryRow() {
        db.createIndex("users", "city");

        QueryResult either = db.select(where(eq("city", "Pune").or(eq("city", "Mumbai"))));
        QueryResult notPune = db.select(where(eq("city", "Pune").not()));

        assertEquals(List.of("Ana", "Chen", "Dina"), names(either));
        assertEquals(5, either.rowsScanned());
        assertEquals(List.of("Ben", "Dina", "Eli"), names(notPune));
        assertEquals(5, notPune.rowsScanned());
    }

    @Test
    @DisplayName("an index on one column does not help an eq on another column")
    void otherColumnScansEveryRow() {
        db.createIndex("users", "city");

        QueryResult result = db.select(where(eq("name", "Ben")));

        assertEquals(List.of("Ben"), names(result));
        assertEquals(5, result.rowsScanned());
    }

    @Test
    @DisplayName("an indexed eq on a value no row holds scans nothing")
    void missingValueScansNothing() {
        db.createIndex("users", "city");

        QueryResult result = db.select(where(eq("city", "Goa")));

        assertEquals(List.of(), result.rows());
        assertEquals(0, result.rowsScanned());
    }

    @Test
    @DisplayName("an index on a number column finds rows by number")
    void numberIndex() {
        db.createIndex("users", "age");

        QueryResult result = db.select(where(eq("age", 31).and(lt("name", "E"))));

        assertEquals(List.of("Ana", "Dina"), names(result));
        assertEquals(3, result.rowsScanned());
    }

    @Test
    @DisplayName("rows that tie on every sort key keep their insertion order")
    void tiesKeepInsertionOrder() {
        Query query = Query.from("users").orderBy("age", DESC).build();

        assertEquals(List.of("Chen", "Ana", "Dina", "Eli", "Ben"), names(db.select(query)));
    }

    @Test
    @DisplayName("a text column sorts alphabetically")
    void textSort() {
        Query query = Query.from("users").orderBy("name", DESC).build();

        assertEquals(List.of("Eli", "Dina", "Chen", "Ben", "Ana"), names(db.select(query)));
    }

    @Test
    @DisplayName("ordering by a column the table lacks throws ColumnNotFoundException, even on an empty table")
    void orderByMissingColumn() {
        db.createTable("orders", List.of(new Column("id", INT)));

        assertThrows(ColumnNotFoundException.class,
                () -> db.select(Query.from("orders").orderBy("total", ASC).build()));
    }

    @Test
    @DisplayName("indexing a column twice throws IllegalArgumentException")
    void duplicateIndex() {
        db.createIndex("users", "city");

        assertThrows(IllegalArgumentException.class, () -> db.createIndex("users", "city"));
    }

    @Test
    @DisplayName("indexing a column the table lacks throws ColumnNotFoundException")
    void indexOnMissingColumn() {
        assertThrows(ColumnNotFoundException.class, () -> db.createIndex("users", "email"));
    }

    @Test
    @DisplayName("indexing a table that does not exist throws TableNotFoundException")
    void indexOnMissingTable() {
        assertThrows(TableNotFoundException.class, () -> db.createIndex("orders", "id"));
    }

    @Test
    @DisplayName("each table's index finds only that table's rows")
    void indexesBelongToTheirTable() {
        db.createTable("offices", List.of(new Column("city", TEXT)));
        db.insert("offices", Map.of("city", "Pune"));
        db.createIndex("offices", "city");
        db.createIndex("users", "city");

        assertEquals(1, db.select(Query.from("offices").where(eq("city", "Pune")).build()).rows().size());
        assertEquals(2, db.select(where(eq("city", "Pune"))).rows().size());
    }

    private void insert(int id, String name, int age, String city) {
        db.insert("users", Map.of("id", id, "name", name, "age", age, "city", city));
    }

    private static Query where(Filter filter) {
        return Query.from("users").where(filter).build();
    }

    private static List<Object> names(QueryResult result) {
        return result.rows().stream().map(row -> row.get("name")).toList();
    }
}
