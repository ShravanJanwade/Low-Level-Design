public class Main {
    abstract static class BookingException extends RuntimeException {
        BookingException(String message) {
            super(message);
        }
    }

    static final class InvalidBookingException extends BookingException {
        InvalidBookingException(String message) {
            super(message);
        }
    }

    static final class FullyBookedException extends BookingException {
        FullyBookedException(String message) {
            super(message);
        }
    }

    static void book(int partySize) {
        if (partySize < 1) {
            throw new InvalidBookingException("party of " + partySize);
        }
        if (partySize > 6) {
            throw new FullyBookedException("no table for " + partySize);
        }
        System.out.println("booked " + partySize);
    }

    static void handle(int partySize) {
        try {
            book(partySize);
        } catch (InvalidBookingException e) {
            System.out.println("fix: " + e.getMessage());
        } catch (BookingException e) {
            System.out.println("sorry: " + e.getMessage());
        } finally {
            System.out.println("next");
        }
    }

    public static void main(String[] args) {
        handle(2);
        handle(0);
        handle(8);
    }
}
