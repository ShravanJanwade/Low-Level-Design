package kvstore;

/** Runs each part's main flow and prints what happens. */
public final class Main {
    private Main() {}

    public static void main(String[] args) {
        basics();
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

    private static String show(KeyValueStore store, String key) {
        return store.get(key).orElse("missing");
    }
}
