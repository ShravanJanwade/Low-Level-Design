package qasite.model;

import java.util.Comparator;

/** How a search orders the questions it finds; each order carries its own comparator. Ties stay newest first. */
public enum SortOrder {
    /** The highest score first. */
    VOTES(Comparator.comparingInt(Question::score).reversed()),
    /** The most recently asked first. */
    NEWEST(Comparator.comparing(Question::postedAt).reversed()),
    /** The question with the most answers first. */
    MOST_ANSWERS(Comparator.comparingInt(Question::answerCount).reversed());

    private final Comparator<Question> comparator;

    SortOrder(Comparator<Question> comparator) {
        this.comparator = comparator;
    }

    public Comparator<Question> comparator() {
        return comparator;
    }
}
