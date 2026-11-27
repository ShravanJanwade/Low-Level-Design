package dailygrind.library;

import java.time.LocalDate;

/** The café's lending shelf: members borrow books and bring them back. Leave this file as it is. */
public interface Library {
    /** Lends the book to the member and returns the day it is due back. */
    LocalDate borrow(String member, String book);

    /** Takes the book back and returns the fine in cents, which is 0 when it is on time. */
    long giveBack(String book);
}
