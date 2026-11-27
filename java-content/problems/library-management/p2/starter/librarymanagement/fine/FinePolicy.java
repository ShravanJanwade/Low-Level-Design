package librarymanagement.fine;

import java.time.LocalDate;
import librarymanagement.model.Loan;

/** Prices a late return. Libraries change these rules often, so each rule is its own class. Leave this file as it is. */
public interface FinePolicy {
    /** The fine in cents for this loan if the book comes back on the given day; 0 when it is on time. */
    long fineCents(Loan loan, LocalDate returnedOn);
}
