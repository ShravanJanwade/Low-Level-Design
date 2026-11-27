package lfucache;

/** Runs all three parts: the same requests through one Cache with each policy, then the LfuCache from parts 1 and 2. */
public final class Main {
    public static void main(String[] args) {
        System.out.println("Room for 3 pages: put /home, /cart and /help; get /home 3 times, then /cart, then /help");
        run("LfuPolicy", new LfuPolicy<>());
        run("LruPolicy", new LruPolicy<>());

        LfuCache<String, String> pages = new LfuCache<>(2);
        pages.put("/home", "Welcome");
        pages.get("/home");
        System.out.println("LfuCache works as in parts 1 and 2: /home used " + pages.frequency("/home") + " times");
    }

    private static void run(String name, EvictionPolicy<String> policy) {
        Cache<String, String> pages = new Cache<>(3, policy);
        pages.put("/home", "Welcome");
        pages.put("/cart", "Your cart");
        pages.put("/help", "Help center");
        for (int i = 0; i < 3; i++) {
            pages.get("/home");
        }
        pages.get("/cart");
        pages.get("/help");

        String next = pages.evictionOrder().get(0);
        pages.put("/search", "Results");
        System.out.println(name + " evicts " + next + " to make room for /search; next to go: " + pages.evictionOrder());
    }
}
