package librarymanagement.service;

import java.time.Clock;
import java.time.LocalDate;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.Deque;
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
import librarymanagement.notify.BookReadyListener;
import librarymanagement.repository.BookRepository;
import librarymanagement.repository.MemberRepository;
import librarymanagement.search.Specification;

/** The library's front desk: it lends and takes back books, keeps reservation lines, and tells readers when a book is ready. */
public final class Library {
    private static final int LOAN_DAYS = 14;
    private static final Comparator<Book> BY_TITLE =
            Comparator.comparing(Book::title, String.CASE_INSENSITIVE_ORDER).thenComparing(Book::id);

    private final BookRepository books;
    private final MemberRepository members;
    private final FinePolicy fines;
    private final Clock clock;
    private final Map<String, Loan> loanByBookId = new HashMap<>();
    private final Map<String, Deque<String>> waitingByBookId = new HashMap<>();
    private final Map<String, String> holdByBookId = new HashMap<>();
    private final List<BookReadyListener> listeners = new ArrayList<>();

    public Library(BookRepository books, MemberRepository members, FinePolicy fines, Clock clock) {
        this.books = Objects.requireNonNull(books, "books");
        this.members = Objects.requireNonNull(members, "members");
        this.fines = Objects.requireNonNull(fines, "fines");
        this.clock = Objects.requireNonNull(clock, "clock");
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

    /** Lends the book for 14 days, if it is on the shelf or held for this member. */
    public Loan borrow(String memberId, String bookId) {
        requireMember(memberId);
        requireBook(bookId);
        if (loanByBookId.containsKey(bookId)) {
            throw new BookUnavailableException("Book " + bookId + " is out on loan");
        }
        String holder = holdByBookId.get(bookId);
        if (holder != null && !holder.equals(memberId)) {
            throw new BookUnavailableException("Book " + bookId + " is held for " + holder);
        }
        holdByBookId.remove(bookId);
        LocalDate today = LocalDate.now(clock);
        Loan loan = new Loan(bookId, memberId, today, today.plusDays(LOAN_DAYS));
        loanByBookId.put(bookId, loan);
        return loan;
    }

    /** Takes a book back, prices any delay with the fine policy, and holds the book for the next member in line. */
    public ReturnReceipt giveBack(String bookId) {
        requireBook(bookId);
        Loan loan = loanByBookId.remove(bookId);
        if (loan == null) {
            throw new IllegalStateException("Book " + bookId + " is not on loan");
        }
        LocalDate today = LocalDate.now(clock);
        holdForNextInLine(bookId);
        return new ReturnReceipt(loan, today, fines.fineCents(loan, today));
    }

    /** Whether the book is on the shelf for anyone: not on loan and not held. */
    public boolean isAvailable(String bookId) {
        requireBook(bookId);
        return !loanByBookId.containsKey(bookId) && !holdByBookId.containsKey(bookId);
    }

    /** Every book the specification accepts, sorted by title. */
    public List<Book> search(Specification<Book> specification) {
        Objects.requireNonNull(specification, "specification");
        return books.findAll().stream().filter(specification::isSatisfiedBy).sorted(BY_TITLE).toList();
    }

    /** Puts the member in line for a book that is out; it is held for them when it comes back. */
    public void reserve(String memberId, String bookId) {
        requireMember(memberId);
        requireBook(bookId);
        if (isAvailable(bookId)) {
            throw new IllegalStateException("Book " + bookId + " is on the shelf: borrow it instead");
        }
        Loan loan = loanByBookId.get(bookId);
        if ((loan != null && loan.memberId().equals(memberId)) || memberId.equals(holdByBookId.get(bookId))) {
            throw new IllegalStateException("Book " + bookId + " is already " + memberId + "'s to take");
        }
        Deque<String> waiting = waitingByBookId.computeIfAbsent(bookId, id -> new ArrayDeque<>());
        if (waiting.contains(memberId)) {
            throw new IllegalStateException(memberId + " has already reserved " + bookId);
        }
        waiting.add(memberId);
    }

    /** The member a returned book is waiting for, if any. */
    public Optional<String> heldFor(String bookId) {
        requireBook(bookId);
        return Optional.ofNullable(holdByBookId.get(bookId));
    }

    /** Adds a listener to tell whenever a reserved book is held for its next reader. */
    public void subscribe(BookReadyListener listener) {
        listeners.add(Objects.requireNonNull(listener, "listener"));
    }

    /** Takes the member out of the book's line; if the book was held for them, it goes to the next reader. */
    public void cancelReservation(String memberId, String bookId) {
        requireMember(memberId);
        requireBook(bookId);
        if (holdByBookId.remove(bookId, memberId)) {
            holdForNextInLine(bookId);
            return;
        }
        Deque<String> waiting = waitingByBookId.get(bookId);
        if (waiting == null || !waiting.remove(memberId)) {
            throw new IllegalStateException(memberId + " has no reservation for " + bookId);
        }
    }

    /** Holds the book for the first member in line and tells every listener; with nobody waiting, it stays on the shelf. */
    private void holdForNextInLine(String bookId) {
        Deque<String> waiting = waitingByBookId.get(bookId);
        if (waiting == null || waiting.isEmpty()) {
            return;
        }
        String next = waiting.poll();
        holdByBookId.put(bookId, next);
        Member member = members.findById(next).orElseThrow();
        Book book = books.findById(bookId).orElseThrow();
        for (BookReadyListener listener : List.copyOf(listeners)) {
            listener.bookReady(member, book);
        }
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
