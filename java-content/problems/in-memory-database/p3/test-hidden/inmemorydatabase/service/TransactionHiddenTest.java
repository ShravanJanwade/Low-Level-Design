package inmemorydatabase.service;

import static inmemorydatabase.model.ColumnType.INT;
import static inmemorydatabase.model.ColumnType.TEXT;
import static inmemorydatabase.query.Filters.eq;
import static inmemorydatabase.query.Filters.lt;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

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

@DisplayName("Database, part 3: delete and transactions, hidden cases")
class TransactionHiddenTest {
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
    @DisplayName("commit without an open transaction throws IllegalStateException")
    void commitWithoutBegin() {
        assertThrows(IllegalStateException.class, db::commit);
    }

    @Test
    @DisplayName("rollback without an open transaction throws IllegalStateException")
    void rollbackWithoutBegin() {
        assertThrows(IllegalStateException.class, db::rollback);
    }

    @Test
    @DisplayName("a commit closes the transaction, so a rollback after it throws and changes nothing")
    void rollbackAfterCommit() {
        db.begin();
        insert(6, "Fay", 22, "Goa");
        db.commit();

        assertThrows(IllegalStateException.class, db::rollback);
        assertEquals(6, all().rows().size());
    }

    @Test
    @DisplayName("changes made outside a transaction are not undone by a later rollback")
    void changesOutsideATransactionStay() {
        insert(6, "Fay", 22, "Goa");
        db.begin();
        db.delete("users", eq("name", "Ana"));

        db.rollback();

        assertEquals(List.of("Ana", "Ben", "Chen", "Dina", "Eli", "Fay"), names(all()));
    }

    @Test
    @DisplayName("a failed insert inside a transaction records nothing and leaves the transaction open")
    void failedInsertInsideTransaction() {
        db.begin();
        assertThrows(InvalidRowException.class,
                () -> db.insert("users", Map.of("id", 6, "name", "Fay", "age", "young", "city", "Goa")));
        insert(7, "Gus", 50, "Pune");

        db.rollback();

        assertEquals(EVERYONE, names(all()));
    }

    @Test
    @DisplayName("a rollback puts deleted rows back into every index")
    void rollbackRestoresIndexes() {
        db.createIndex("users", "city");
        db.begin();
        db.delete("users", eq("city", "Delhi"));
        assertEquals(0, db.select(where(eq("city", "Delhi"))).rowsScanned());

        db.rollback();
        QueryResult delhi = db.select(where(eq("city", "Delhi")));

        assertEquals(List.of("Ben", "Eli"), names(delhi));
        assertEquals(2, delhi.rowsScanned());
    }

    @Test
    @DisplayName("a row inserted and then deleted in one transaction is gone after a rollback")
    void insertThenDeleteThenRollback() {
        db.begin();
        insert(6, "Fay", 22, "Goa");
        db.delete("users", lt("age", 23));

        db.rollback();

        assertEquals(EVERYONE, names(all()));
    }

    @Test
    @DisplayName("a rollback undoes changes to several tables")
    void rollbackAcrossTables() {
        db.createTable("cities", List.of(new Column("name", TEXT)));
        db.insert("cities", Map.of("name", "Pune"));
        db.begin();
        db.insert("cities", Map.of("name", "Goa"));
        db.delete("users", eq("city", "Pune"));

        db.rollback();

        assertEquals(1, db.select(Query.from("cities").build()).rows().size());
        assertEquals(EVERYONE, names(all()));
    }

    @Test
    @DisplayName("a new transaction can begin after a rollback")
    void beginAgainAfterRollback() {
        db.begin();
        db.rollback();

        db.begin();
        insert(6, "Fay", 22, "Goa");
        db.commit();

        assertEquals(6, all().rows().size());
    }

    @Test
    @DisplayName("createTable and createIndex are not allowed inside a transaction")
    void noSchemaChangesInsideATransaction() {
        db.begin();

        assertThrows(IllegalStateException.class,
                () -> db.createTable("cities", List.of(new Column("name", TEXT))));
        assertThrows(IllegalStateException.class, () -> db.createIndex("users", "city"));
    }

    @Test
    @DisplayName("a delete that matches nothing removes nothing and returns 0")
    void deleteNothing() {
        assertEquals(0, db.delete("users", eq("city", "Goa")));
        assertEquals(EVERYONE, names(all()));
    }

    @Test
    @DisplayName("deleting from a table that does not exist throws TableNotFoundException")
    void deleteFromMissingTable() {
        assertThrows(TableNotFoundException.class, () -> db.delete("orders", eq("id", 1)));
    }

    @Test
    @DisplayName("a delete through an index removes the rows from the index too")
    void deleteThroughIndex() {
        db.createIndex("users", "city");

        assertEquals(2, db.delete("users", eq("city", "Pune")));
        QueryResult pune = db.select(where(eq("city", "Pune")));

        assertEquals(List.of(), pune.rows());
        assertEquals(0, pune.rowsScanned());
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
