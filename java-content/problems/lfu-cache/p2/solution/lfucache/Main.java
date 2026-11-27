package lfucache;

/** Runs parts 1 and 2: when keys tie on uses, the cache evicts the one used least recently. */
public final class Main {
    public static void main(String[] args) {
        LfuCache<String, String> pages = new LfuCache<>(3);
        pages.put("/home", "Welcome");
        pages.put("/cart", "Your cart");
        pages.put("/help", "Help center");
        pages.get("/home");
        pages.get("/cart");
        pages.get("/help");
        System.out.println("All three used twice, next to go first: " + pages.evictionOrder());

        pages.put("/search", "Results");
        System.out.println("/search evicts /home, the least recently used of them: " + pages.evictionOrder());

        pages.get("/cart");
        System.out.println("A third use moves /cart to the back: " + pages.evictionOrder());
    }
}
