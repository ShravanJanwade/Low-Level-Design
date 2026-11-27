package lfucache;

/** The third-policy extension: the same requests through one Cache class with three policies, and three different evictions. */
public final class Main {
    public static void main(String[] args) {
        System.out.println("Room for 3 pages: put /home and /help; get /help once and /home twice; put /cart");
        run("LfuPolicy", new LfuPolicy<>());
        run("LruPolicy", new LruPolicy<>());
        run("FifoPolicy", new FifoPolicy<>());
    }

    private static void run(String name, EvictionPolicy<String> policy) {
        Cache<String, String> pages = new Cache<>(3, policy);
        pages.put("/home", "Welcome");
        pages.put("/help", "Help center");
        pages.get("/help");
        pages.get("/home");
        pages.get("/home");
        pages.put("/cart", "Your cart");

        String next = pages.evictionOrder().get(0);
        pages.put("/search", "Results");
        System.out.println(name + " evicts " + next + " to make room for /search");
    }
}
