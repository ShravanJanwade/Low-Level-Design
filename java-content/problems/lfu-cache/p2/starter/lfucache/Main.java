package lfucache;

/** Runs part 1: a cache with room for three pages evicts the page used least often. */
public final class Main {
    public static void main(String[] args) {
        LfuCache<String, String> pages = new LfuCache<>(3);
        pages.put("/home", "Welcome");
        pages.put("/cart", "Your cart");
        pages.put("/help", "Help center");
        pages.get("/home");
        pages.get("/home");
        pages.get("/cart");
        System.out.println("Uses: /home " + pages.frequency("/home") + ", /cart " + pages.frequency("/cart")
                + ", /help " + pages.frequency("/help"));

        pages.put("/search", "Results");
        System.out.println("/search needs room, so /help, used least, is evicted: " + !pages.containsKey("/help"));
        System.out.println(pages.size() + " pages cached, and /search starts with " + pages.frequency("/search") + " use");
        System.out.println("/home is still there: " + pages.get("/home").orElse("missing"));
    }
}
