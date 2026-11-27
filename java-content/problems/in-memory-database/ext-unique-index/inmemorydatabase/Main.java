package inmemorydatabase;

import static inmemorydatabase.model.ColumnType.INT;
import static inmemorydatabase.model.ColumnType.TEXT;
import static inmemorydatabase.query.Filters.eq;
import static inmemorydatabase.query.Filters.gt;
import static inmemorydatabase.query.SortOrder.ASC;
import static inmemorydatabase.query.SortOrder.DESC;

import inmemorydatabase.exception.DuplicateKeyException;
import inmemorydatabase.exception.InvalidRowException;
import inmemorydatabase.model.Column;
import inmemorydatabase.query.Query;
import inmemorydatabase.query.QueryResult;
import inmemorydatabase.service.Database;
import java.util.List;
import java.util.Map;

/** Runs every part: typed rows and where clauses, an index and sorting, then a rollback and a commit. */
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
        try {
            db.insert("users", Map.of("id", 6, "name", "Fay", "age", "forty", "city", "Goa"));
        } catch (InvalidRowException rejected) {
            System.out.println("Rejected: " + rejected.getMessage());
        }

        db.createUniqueIndex("users", "id");
        try {
            insert(db, 1, "Ann", 29, "Goa");
        } catch (DuplicateKeyException duplicate) {
            System.out.println("Rejected: " + duplicate.getMessage());
        }

        db.createIndex("users", "city");
        System.out.println("Created an index on users.city");
        show(db, "city = Pune and age > 40", Query.from("users").where(eq("city", "Pune").and(gt("age", 40))));
        show(db, "order by city, then age desc", Query.from("users").orderBy("city", ASC).orderBy("age", DESC));

        db.begin();
        insert(db, 6, "Fay", 22, "Pune");
        int deleted = db.delete("users", eq("city", "Delhi"));
        System.out.println("begin: insert Fay, delete city = Delhi (" + deleted + " rows)");
        show(db, "inside the transaction", Query.from("users"));
        db.rollback();
        show(db, "after rollback", Query.from("users"));
        show(db, "city = Delhi after rollback", Query.from("users").where(eq("city", "Delhi")));

        db.begin();
        insert(db, 6, "Fay", 22, "Pune");
        db.commit();
        show(db, "after begin, insert Fay, commit", Query.from("users"));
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
