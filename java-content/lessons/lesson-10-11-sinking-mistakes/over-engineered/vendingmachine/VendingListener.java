package vendingmachine;

/** Hears about every sale. Nothing in Part 1 listens. */
public interface VendingListener {
    void dispensed(String code);
}
