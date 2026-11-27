package library;

import java.time.LocalDate;
import java.util.Objects;

/** The link between one member and one copy, with data of its own: the due date. */
public final class Loan {
    private final Member member;
    private final BookCopy copy;
    private final LocalDate due;

    Loan(Member member, BookCopy copy, LocalDate due) {
        this.member = Objects.requireNonNull(member, "member");
        this.copy = Objects.requireNonNull(copy, "copy");
        this.due = Objects.requireNonNull(due, "due");
    }

    public Member member() {
        return member;
    }

    public BookCopy copy() {
        return copy;
    }

    public LocalDate due() {
        return due;
    }
}
