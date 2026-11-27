package dailygrind.floor;

/** Places two tables, then looks one up with coordinates a manager typed in. */
public class Main {
    public static void main(String[] args) {
        FloorPlan plan = new FloorPlan();
        plan.placeTable(new Point(2, 0), 7);
        plan.placeTable(new Point(4, 3), 12);

        Point typed = new Point(2, 0);
        String table = plan.tableAt(typed).map(String::valueOf).orElse("none");
        System.out.println("Table at " + typed + ": " + table);
        System.out.println("Tables placed: " + plan.tableCount());
    }
}
