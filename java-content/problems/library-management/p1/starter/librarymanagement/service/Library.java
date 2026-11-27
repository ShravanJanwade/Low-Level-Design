package librarymanagement.service;

import java.time.Clock;
import java.util.List;
import librarymanagement.model.Book;
import librarymanagement.model.Loan;
import librarymanagement.model.Member;
import librarymanagement.model.ReturnReceipt;
import librarymanagement.repository.BookRepository;
import librarymanagement.repository.MemberRepository;
import librarymanagement.search.Specification;

/** The library's front desk: it adds books and members, lends and takes back books, and searches the catalog. */
public final class Library {

    public Library(BookRepository books, MemberRepository members, Clock clock) {
        throw new UnsupportedOperationException("Part 1: keep the repositories and the clock");
    }

    /** Adds a book to the catalog. */
    public void addBook(Book book) {
        throw new UnsupportedOperationException("Part 1: save the book, refusing an id that is already taken");
    }

    /** Signs up a member. */
    public void addMember(Member member) {
        throw new UnsupportedOperationException("Part 1: save the member, refusing an id that is already taken");
    }

    /** Lends the book to the member for 14 days. */
    public Loan borrow(String memberId, String bookId) {
        throw new UnsupportedOperationException("Part 1: lend the book if it is on the shelf");
    }

    /** Takes a book back and charges 25 cents for each day late. */
    public ReturnReceipt giveBack(String bookId) {
        throw new UnsupportedOperationException("Part 1: close the loan and work out the fine");
    }

    /** Whether the book is on the shelf right now. */
    public boolean isAvailable(String bookId) {
        throw new UnsupportedOperationException("Part 1: say whether the book is on the shelf");
    }

    /** Every book the specification accepts, sorted by title. */
    public List<Book> search(Specification<Book> specification) {
        throw new UnsupportedOperationException("Part 1: filter the catalog with the specification and sort by title");
    }
}
