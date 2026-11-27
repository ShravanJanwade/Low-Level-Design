package inmemorydatabase.service;

import static inmemorydatabase.model.ColumnType.INT;
import static inmemorydatabase.model.ColumnType.TEXT;
import static inmemorydatabase.query.Filters.eq;
import static inmemorydatabase.query.Filters.gt;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import inmemorydatabase.model.Column;
import inmemorydatabase.query.Filter;
import inmemorydatabase.query.Query;
import inmemorydatabase.query.QueryResult;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

@DisplayName("Database, part 3: delete and transactions")
class TransactionTest {
    private static final List<String> EVERYONE = List.of("Ana", "Ben", "Chen", "Dina", "Eli");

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
    @DisplayName("delete removes the matching rows and returns how many it removed")
    void deleteRemovesRows() {
        int deleted = db.delete("users", eq("city", "Delhi"));

        assertEquals(2, deleted);
        assertEquals(List.of("Ana", "Chen", "Dina"), names(all()));
    }

    @Test
    @DisplayName("a rollback removes the rows inserted since begin")
    void rollbackUndoesInserts() {
        db.begin();
        insert(6, "Fay", 22, "Goa");
        insert(7, "Gus", 50, "Pune");

        db.rollback();

        assertEquals(EVERYONE, names(all()));
    }

    @Test
    @DisplayName("a rollback puts deleted rows back in their places")
    void rollbackRestoresDeletes() {
        db.begin();
        db.delete("users", gt("age", 30));

        db.rollback();

        assertEquals(EVERYONE, names(all()));
    }

    @Test
    @DisplayName("a commit keeps the transaction's changes")
    void commitKeepsChanges() {
        db.begin();
        insert(6, "Fay", 22, "Goa");
        db.delete("users", eq("name", "Ben"));

        db.commit();

        assertEquals(List.of("Ana", "Chen", "Dina", "Eli", "Fay"), names(all()));
    }

    @Test
    @DisplayName("reads inside a transaction see its own changes")
    void readsSeeOwnChanges() {
        db.begin();
        insert(6, "Fay", 22, "Pune");
        db.delete("users", eq("name", "Ana"));

        assertEquals(List.of("Chen", "Fay"), names(db.select(where(eq("city", "Pune")))));
    }

    @Test
    @DisplayName("after a rollback, an index no longer finds the rows the transaction inserted")
    void rollbackCleansTheIndex() {
        db.createIndex("users", "city");
        db.begin();
        insert(6, "Fay", 22, "Pune");

        db.rollback();
        QueryResult pune = db.select(where(eq("city", "Pune")));

        assertEquals(List.of("Ana", "Chen"), names(pune));
        assertEquals(2, pune.rowsScanned());
    }

    @Test
    @DisplayName("beginning a second transaction while one is open throws IllegalStateException")
    void oneTransactionAtATime() {
        db.begin();

        assertThrows(IllegalStateException.class, db::begin);
    }

    private void insert(int id, String name, int age, String city) {
        db.insert("users", Map.of("id", id, "name", name, "age", age, "city", city));
    }

    private QueryResult all() {
        return db.select(Query.from("users").build());
    }

    private static Query where(Filter filter) {
        return Query.from("users").where(filter).build();
    }

    private static List<Object> names(QueryResult result) {
        return result.rows().stream().map(row -> row.get("name")).toList();
    }
}
