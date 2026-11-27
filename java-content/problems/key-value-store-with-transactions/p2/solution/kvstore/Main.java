package kvstore;

/** Runs each part's main flow and prints what happens. */
public final class Main {
    private Main() {}

    public static void main(String[] args) {
        basics();
        transactions();
    }

    private static void basics() {
        System.out.println("Part 1: get, set and delete");
        KeyValueStore store = new KeyValueStore();
        store.set("ana", "1");
        store.set("ben", "2");
        System.out.println("set ana = 1 and ben = 2; get ana = " + show(store, "ana"));
        store.set("ana", "5");
        System.out.println("set ana = 5; get ana = " + show(store, "ana"));
        boolean deleted = store.delete("ben");
        System.out.println("delete ben = " + deleted + "; get ben = " + show(store, "ben"));
        System.out.println("delete ben again = " + store.delete("ben"));
    }

    private static void transactions() {
        System.out.println();
        System.out.println("Part 2: nested transactions");
        KeyValueStore store = new KeyValueStore();
        store.set("ana", "10");
        store.begin();
        store.set("ana", "20");
        store.begin();
        store.set("ana", "30");
        System.out.println("set ana = 10; begin; set ana = 20; begin; set ana = 30");
        report(store, "inside both");
        store.rollback();
        report(store, "rollback the inner one");
        store.commit();
        report(store, "commit the outer one");
        store.begin();
        store.set("cy", "1");
        store.begin();
        store.set("cy", "2");
        store.commit();
        String cy = show(store, "cy");
        System.out.println("begin; set cy = 1; begin; set cy = 2; commit: cy = " + cy);
        store.rollback();
        System.out.println("rollback the outer one: cy = " + show(store, "cy"));
        try {
            store.rollback();
        } catch (NoTransactionException e) {
            System.out.println("rollback with nothing open: " + e.getMessage());
        }
    }

    private static void report(KeyValueStore store, String step) {
        System.out.println(step + ": ana = " + show(store, "ana") + ", depth = " + store.depth());
    }

    private static String show(KeyValueStore store, String key) {
        return store.get(key).orElse("missing");
    }
}
