package lrucache;

/** Runs the cache through its main flow and prints what happens. */
public final class Main {
    private Main() {}

    public static void main(String[] args) {
        leastRecentlyUsed();
    }

    private static void leastRecentlyUsed() {
        System.out.println("Part 1: least recently used");
        LruCache<Integer, String> users = new LruCache<>(3);
        users.put(1, "Ana");
        users.put(2, "Ben");
        users.put(3, "Chen");
        System.out.println("put users 1, 2 and 3 into a cache of 3: " + users.keys());
        String name = users.get(1).orElse("missing");
        System.out.println("get(1) = " + name + ", and 1 moves to the front: " + users.keys());
        users.put(4, "Dee");
        System.out.println("put(4) evicts 2, the least recently used: " + users.keys());
        System.out.println("get(2) = " + users.get(2).orElse("missing"));
    }
}
