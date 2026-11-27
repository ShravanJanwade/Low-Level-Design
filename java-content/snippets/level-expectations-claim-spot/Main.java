import java.util.concurrent.atomic.AtomicReferenceArray;

public class Main {
    public static void main(String[] args) {
        AtomicReferenceArray<String> spots = new AtomicReferenceArray<>(2);
        System.out.println(spots.compareAndSet(0, null, "KA-01"));
        System.out.println(spots.compareAndSet(0, null, "KA-02"));
        System.out.println(spots.compareAndSet(1, null, "KA-02"));
        System.out.println(spots);
    }
}
