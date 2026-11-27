import java.util.concurrent.atomic.AtomicReference;

public class Main {
    record Seat(int version, String holder) {}

    public static void main(String[] args) {
        AtomicReference<Seat> seat = new AtomicReference<>(new Seat(1, "nobody"));
        Seat anaSaw = seat.get();
        Seat benSaw = seat.get();

        System.out.println(seat.compareAndSet(benSaw, new Seat(2, "Ben")));
        System.out.println(seat.compareAndSet(anaSaw, new Seat(2, "Ana")));
        System.out.println(seat.get());

        Seat lookalike = new Seat(2, "Ben");
        System.out.println(seat.compareAndSet(lookalike, new Seat(3, "Cy")));
        System.out.println(seat.get().holder());
    }
}
