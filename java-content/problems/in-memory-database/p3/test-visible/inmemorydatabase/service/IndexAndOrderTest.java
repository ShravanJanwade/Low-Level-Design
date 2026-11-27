package inmemorydatabase.service;

import static inmemorydatabase.model.ColumnType.INT;
import static inmemorydatabase.model.ColumnType.TEXT;
import static inmemorydatabase.query.Filters.eq;
import static inmemorydatabase.query.Filters.gt;
import static inmemorydatabase.query.SortOrder.ASC;
import static inmemorydatabase.query.SortOrder.DESC;
import static org.junit.jupiter.api.Assertions.assertEquals;

import inmemorydatabase.model.Column;
import inmemorydatabase.model.Row;
import inmemorydatabase.query.Filter;
import inmemorydatabase.query.Query;
import inmemorydatabase.query.QueryResult;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Database, part 2: indexes and order by")
class IndexAndOrderTest {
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
    @DisplayName("an eq on an indexed column scans only the rows that hold the value")
    void indexedEq() {
        db.createIndex("users", "city");

        QueryResult result = db.select(where(eq("city", "Delhi")));

        assertEquals(List.of("Ben", "Eli"), names(result));
        assertEquals(2, result.rowsScanned());
    }

    @Test
    @DisplayName("without an index, the same query scans every row")
    void withoutIndex() {
        QueryResult result = db.select(where(eq("city", "Delhi")));

        assertEquals(List.of("Ben", "Eli"), names(result));
        assertEquals(5, result.rowsScanned());
    }

    @Test
    @DisplayName("rows inserted after createIndex are found through the index")
    void laterRowsAreIndexed() {
        db.createIndex("users", "city");
        insert(6, "Fay", 22, "Delhi");

        QueryResult result = db.select(where(eq("city", "Delhi")));

        assertEquals(List.of("Ben", "Eli", "Fay"), names(result));
        assertEquals(3, result.rowsScanned());
    }

    @Test
    @DisplayName("an and with an indexed eq on either side reads through the index")
    void andUsesTheIndex() {
        db.createIndex("users", "city");

        QueryResult left = db.select(where(eq("city", "Pune").and(gt("age", 40))));
        QueryResult right = db.select(where(gt("age", 40).and(eq("city", "Pune"))));

        assertEquals(List.of("Chen"), names(left));
        assertEquals(2, left.rowsScanned());
        assertEquals(List.of("Chen"), names(right));
        assertEquals(2, right.rowsScanned());
    }

    @Test
    @DisplayName("an indexed query returns the same rows in the same order as a full scan")
    void indexChangesOnlyTheCost() {
        Query query = Query.from("users").where(eq("city", "Pune")).where(gt("age", 20)).build();
        List<Row> scanned = db.select(query).rows();

        db.createIndex("users", "city");

        assertEquals(scanned, db.select(query).rows());
    }

    @Test
    @DisplayName("orderBy sorts by a column, ascending or descending")
    void orderBySortsRows() {
        assertEquals(List.of("Ben", "Eli", "Ana", "Dina", "Chen"),
                names(db.select(Query.from("users").orderBy("age", ASC).build())));
        assertEquals(List.of("Chen", "Dina", "Ana", "Eli", "Ben"),
                names(db.select(Query.from("users").orderBy("age", DESC).build())));
    }

    @Test
    @DisplayName("a second orderBy breaks ties left by the first")
    void secondSortKey() {
        Query query = Query.from("users").orderBy("city", ASC).orderBy("age", DESC).build();

        assertEquals(List.of("Eli", "Ben", "Dina", "Chen", "Ana"), names(db.select(query)));
    }

    @Test
    @DisplayName("an indexed query can be sorted too")
    void indexedAndSorted() {
        db.createIndex("users", "city");
        Query query = Query.from("users").where(eq("city", "Pune")).orderBy("age", DESC).build();

        QueryResult result = db.select(query);

        assertEquals(List.of("Chen", "Ana"), names(result));
        assertEquals(2, result.rowsScanned());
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
