package librarymanagement.service;

import java.time.Clock;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import librarymanagement.exception.BookNotFoundException;
import librarymanagement.exception.BookUnavailableException;
import librarymanagement.exception.MemberNotFoundException;
import librarymanagement.fine.FinePolicy;
import librarymanagement.model.Book;
import librarymanagement.model.Loan;
import librarymanagement.model.Member;
import librarymanagement.model.ReturnReceipt;
import librarymanagement.repository.BookRepository;
import librarymanagement.repository.MemberRepository;
import librarymanagement.search.Specification;

/** The library's front desk: it adds books and members, lends and takes back books, and searches the catalog. */
public final class Library {
    private static final int LOAN_DAYS = 14;
    private static final long FINE_CENTS_PER_DAY = 25;
    private static final Comparator<Book> BY_TITLE =
            Comparator.comparing(Book::title, String.CASE_INSENSITIVE_ORDER).thenComparing(Book::id);

    private final BookRepository books;
    private final MemberRepository members;
    private final Clock clock;
    private final Map<String, Loan> loanByBookId = new HashMap<>();

    public Library(BookRepository books, MemberRepository members, Clock clock) {
        this.books = Objects.requireNonNull(books, "books");
        this.members = Objects.requireNonNull(members, "members");
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    /** Part 2: a library that prices late returns with the fine policy it is given. */
    public Library(BookRepository books, MemberRepository members, FinePolicy fines, Clock clock) {
        throw new UnsupportedOperationException("Part 2: keep the fine policy too, and drop the fixed 25 cents a day");
    }

    /** Adds a book to the catalog. */
    public void addBook(Book book) {
        Objects.requireNonNull(book, "book");
        if (books.findById(book.id()).isPresent()) {
            throw new IllegalArgumentException("A book with id " + book.id() + " is already in the catalog");
        }
        books.save(book);
    }

    /** Signs up a member. */
    public void addMember(Member member) {
        Objects.requireNonNull(member, "member");
        if (members.findById(member.id()).isPresent()) {
            throw new IllegalArgumentException("A member with id " + member.id() + " already exists");
        }
        members.save(member);
    }

    /** Lends the book to the member for 14 days. */
    public Loan borrow(String memberId, String bookId) {
        requireMember(memberId);
        requireBook(bookId);
        if (loanByBookId.containsKey(bookId)) {
            throw new BookUnavailableException("Book " + bookId + " is out on loan");
        }
        LocalDate today = LocalDate.now(clock);
        Loan loan = new Loan(bookId, memberId, today, today.plusDays(LOAN_DAYS));
        loanByBookId.put(bookId, loan);
        return loan;
    }

    /** Takes a book back and charges 25 cents for each day late. */
    public ReturnReceipt giveBack(String bookId) {
        requireBook(bookId);
        Loan loan = loanByBookId.remove(bookId);
        if (loan == null) {
            throw new IllegalStateException("Book " + bookId + " is not on loan");
        }
        LocalDate today = LocalDate.now(clock);
        long daysLate = Math.max(0, ChronoUnit.DAYS.between(loan.dueOn(), today));
        return new ReturnReceipt(loan, today, daysLate * FINE_CENTS_PER_DAY);
    }

    /** Whether the book is on the shelf right now. */
    public boolean isAvailable(String bookId) {
        requireBook(bookId);
        return !loanByBookId.containsKey(bookId);
    }

    /** Every book the specification accepts, sorted by title. */
    public List<Book> search(Specification<Book> specification) {
        Objects.requireNonNull(specification, "specification");
        return books.findAll().stream().filter(specification::isSatisfiedBy).sorted(BY_TITLE).toList();
    }

    /** Part 2: puts the member in line for a book that is out; it is held for them when it comes back. */
    public void reserve(String memberId, String bookId) {
        throw new UnsupportedOperationException("Part 2: add the member to the book's line, first come, first served");
    }

    /** Part 2: the member a returned book is waiting for, if any. */
    public Optional<String> heldFor(String bookId) {
        throw new UnsupportedOperationException("Part 2: say who the book is held for");
    }

    private void requireMember(String memberId) {
        Objects.requireNonNull(memberId, "memberId");
        if (members.findById(memberId).isEmpty()) {
            throw new MemberNotFoundException(memberId);
        }
    }

    private void requireBook(String bookId) {
        Objects.requireNonNull(bookId, "bookId");
        if (books.findById(bookId).isEmpty()) {
            throw new BookNotFoundException(bookId);
        }
    }
}
