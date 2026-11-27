package lfucache;

/** The remove extension: a caller removes a key, and the policy forgets it too. */
public final class Main {
    public static void main(String[] args) {
        Cache<String, String> pages = new Cache<>(3, new LfuPolicy<>());
        pages.put("/home", "Welcome");
        pages.put("/cart", "Your cart");
        pages.put("/help", "Help center");
        pages.get("/home");
        pages.get("/home");
        pages.get("/cart");
        System.out.println("Next to go: " + pages.evictionOrder());

        System.out.println("remove /help: " + pages.remove("/help").orElse("nothing") + "; next to go: " + pages.evictionOrder());
        System.out.println("remove /help again: " + pages.remove("/help").orElse("nothing"));

        LfuPolicy<String> policy = new LfuPolicy<>();
        policy.keyAdded("/home");
        policy.keyAdded("/help");
        policy.keyUsed("/home");
        policy.keyRemoved("/help");
        System.out.println("A policy whose only key with one use was removed still evicts: " + policy.evict());
    }
}
