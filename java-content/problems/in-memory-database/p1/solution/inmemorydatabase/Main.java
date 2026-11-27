package inmemorydatabase;

import static inmemorydatabase.model.ColumnType.INT;
import static inmemorydatabase.model.ColumnType.TEXT;
import static inmemorydatabase.query.Filters.eq;
import static inmemorydatabase.query.Filters.gt;
import static inmemorydatabase.query.Filters.lt;

import inmemorydatabase.exception.InvalidRowException;
import inmemorydatabase.model.Column;
import inmemorydatabase.query.Query;
import inmemorydatabase.query.QueryResult;
import inmemorydatabase.service.Database;
import java.util.List;
import java.util.Map;

/** Runs part 1: a users table with typed columns, five rows, and selects with where clauses. */
public final class Main {
    public static void main(String[] args) {
        Database db = new Database();
        db.createTable("users", List.of(
                new Column("id", INT), new Column("name", TEXT), new Column("age", INT), new Column("city", TEXT)));
        insert(db, 1, "Ana", 31, "Pune");
        insert(db, 2, "Ben", 25, "Delhi");
        insert(db, 3, "Chen", 42, "Pune");
        insert(db, 4, "Dina", 35, "Mumbai");
        insert(db, 5, "Eli", 28, "Delhi");
        System.out.println("users: id INT, name TEXT, age INT, city TEXT, with 5 rows");

        show(db, "city = Pune", Query.from("users").where(eq("city", "Pune")));
        show(db, "age > 30 and not city = Pune", Query.from("users").where(gt("age", 30).and(eq("city", "Pune").not())));
        show(db, "age < 30 or city = Mumbai", Query.from("users").where(lt("age", 30).or(eq("city", "Mumbai"))));
        try {
            db.insert("users", Map.of("id", 6, "name", "Fay", "age", "forty", "city", "Goa"));
        } catch (InvalidRowException rejected) {
            System.out.println("Rejected: " + rejected.getMessage());
        }
    }

    private static void insert(Database db, int id, String name, int age, String city) {
        db.insert("users", Map.of("id", id, "name", name, "age", age, "city", city));
    }

    private static void show(Database db, String label, Query.Builder query) {
        QueryResult result = db.select(query.build());
        List<Object> names = result.rows().stream().map(row -> row.get("name")).toList();
        System.out.println(label + ": " + names + ", " + result.rowsScanned() + " rows scanned");
    }
}
