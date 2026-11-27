package qasite.model;

/** How a search orders the questions it finds. Among equals, the newest question always comes first. */
public enum SortOrder {
    /** The highest score first. */
    VOTES,
    /** The most recently asked first. */
    NEWEST
}
